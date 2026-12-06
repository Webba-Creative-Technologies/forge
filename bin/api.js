import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function readReference(skillSource, file, field, version) {
  let reference
  try {
    reference = JSON.parse(readFileSync(join(skillSource, file), 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Forge is missing ${file}. Reinstall wss3-forge to restore its API reference.`)
    }
    throw error
  }
  const record = value => value && typeof value === 'object' && !Array.isArray(value)
  if (reference?.version !== version || !record(reference[field]) || !record(reference.types)) {
    throw new Error(`Forge ${file} does not match package version ${version}. Reinstall wss3-forge.`)
  }
  return { entries: reference[field], types: reference.types }
}

function printExport(name, entry) {
  console.log(`${name} (${entry.kind})`)
  if (entry.description) console.log(entry.description)
  if (entry.file) console.log(`File: ${entry.file}`)
  if (entry.declaration) console.log(entry.declaration)
  if (entry.signature) console.log(entry.signature)
  if (entry.propsType) console.log(`Props type: ${entry.propsType}`)
  if (entry.native?.length) console.log(`Native attributes: ${entry.native.join(', ')}`)
  if (entry.anatomy?.length) console.log('Parts: ' + entry.anatomy.map(part => part.name).join(', '))
  if (entry.variants?.length) {
    for (const variant of entry.variants) {
      console.log('\n' + variant.label)
      if (variant.excluded?.length) console.log('  Unavailable: ' + variant.excluded.join(', '))
      printProps(variant.props)
    }
  } else if (entry.props?.length) {
    console.log('Props:')
    printProps(entry.props)
  }
  if (entry.docs) console.log(`Docs: ${entry.docs}`)
}

function printProps(props) {
  for (const prop of props) {
    const defaultValue = prop.defaultValue === undefined ? '' : ` [default: ${prop.defaultValue}]`
    console.log(`  ${prop.name}${prop.required ? '' : '?'}: ${prop.type}${defaultValue}`)
    if (prop.description) console.log(`    ${prop.description}`)
    if (prop.options?.length) console.log(`    Options: ${prop.options.join(', ')}`)
  }
}

function pickTypes(entries, types) {
  const keys = new Set(entries.flatMap(entry => entry.relatedTypes ?? []))
  return Object.fromEntries([...keys].filter(key => Object.hasOwn(types, key)).map(key => [key, types[key]]))
}

function printTypes(types, entries) {
  const printed = new Set(entries.map(entry => entry.declaration).filter(Boolean))
  const declarations = new Set(Object.values(types).map(type => type.declaration))
  const remaining = [...declarations].filter(declaration => declaration && !printed.has(declaration))
  if (remaining.length) {
    console.log('')
    console.log('Related types:')
    console.log(remaining.join('\n\n'))
  }
}

function printBlock(name, block) {
  console.log(`${name} (${block.title})`)
  console.log(block.description)
  console.log(`Forge: ${block.forgeVersion}`)
  const dependencies = Object.entries(block.dependencies ?? {})
  if (dependencies.length) console.log(`Dependencies: ${dependencies.map(([pkg, range]) => `${pkg}@${range}`).join(', ')}`)
  if (block.files?.length) console.log(`Files: ${block.files.map(file => file.target).join(', ')}`)
  for (const [exportName, entry] of Object.entries(block.exports)) {
    console.log('')
    printExport(exportName, entry)
  }
  printTypes(block.types, Object.values(block.exports))
}

function printBackendApi({ name, backend, json, skillSource, version, output }) {
  const read = file => JSON.parse(readFileSync(join(skillSource, 'primitive-api', file + '.json'), 'utf8'))
  const index = read('index')
  if (index.version !== version) throw new Error('The primitive API reference does not match the installed Forge version.')
  if (!Object.hasOwn(index.backends, backend)) throw new Error('Choose a backend from ' + Object.keys(index.backends).join(', ') + '.')
  const exports = index.backends[backend]
  const entry = 'wss3-forge/' + backend
  if (!name) {
    output(json ? JSON.stringify({ version, entry, exports: Object.keys(exports) }, null, 2) : entry + '\n' + Object.keys(exports).join('\n'))
    return
  }
  if (!Object.hasOwn(exports, name)) throw new Error(entry + ' has no export named ' + name + '. Run api --backend ' + backend + ' to list exports.')
  const contract = read(exports[name])[backend][name]
  const inherited = read('native')
  const native = {}
  for (const variant of contract.variants) {
    for (const id of variant.native) {
      const set = inherited.sets[id]
      native[id] ??= Object.fromEntries(set.names.map(key => [key, inherited.attributes[set.owner + '.' + key]]))
    }
  }
  if (json) return output(JSON.stringify({ name, version, entry, ...contract, native }, null, 2))
  output(entry + ' · ' + name)
  output(contract.declaration ?? contract.signatures.join('\n'))
  for (const variant of contract.variants) {
    output('\n' + variant.label)
    for (const prop of variant.props) output('  ' + prop.name + (prop.required ? ': ' : '?: ') + prop.type +
      (prop.options?.length ? ' · options ' + prop.options.join(', ') : '') + (prop.defaultValue ? ' · default ' + prop.defaultValue : '') +
      (prop.description ? '\n    ' + prop.description : ''))
    if (variant.native.length) output('  Inherits ' + variant.native.join(', '))
  }
  for (const [id, attributes] of Object.entries(native)) output('\n' + id + '\n' + Object.entries(attributes).map(([key, type]) => '  ' + key + '?: ' + type).join('\n'))
}

export function runApiCommand({ name, backend, json, skillSource, version, output = console.log }) {
  if (backend) return printBackendApi({ name, backend, json, skillSource, version, output })
  const { entries: exports, types: exportTypes } = readReference(skillSource, 'api-reference.json', 'exports', version)
  if (name && Object.hasOwn(exports, name)) {
    const entry = exports[name]
    const types = pickTypes([entry], exportTypes)
    if (json) output(JSON.stringify({ name, version, entry: 'wss3-forge', ...entry, types }, null, 2))
    else {
      output('Import from wss3-forge')
      printExport(name, entry)
      printTypes(types, [entry])
    }
    return
  }

  const { entries: blocks, types: blockTypes } = readReference(skillSource, 'block-reference.json', 'blocks', version)
  if (name) {
    if (!Object.hasOwn(blocks, name)) throw new Error(`Unknown Forge export or recipe "${name}". Run wss3-forge api to list names.`)
    const block = blocks[name]
    const types = pickTypes(Object.values(block.exports), blockTypes)
    if (json) output(JSON.stringify({ ...block, version, types }, null, 2))
    else printBlock(name, { ...block, types })
    return
  }

  const backends = Object.keys(JSON.parse(readFileSync(join(skillSource, 'primitive-api', 'index.json'), 'utf8')).backends)
  if (json) {
    const exportNames = Object.fromEntries(Object.entries(exports).map(([entryName, { kind }]) => [entryName, { kind }]))
    const blockNames = Object.fromEntries(Object.entries(blocks).map(([id, { title }]) => [id, { title }]))
    output(JSON.stringify({ version, exports: exportNames, blocks: blockNames, backends }, null, 2))
    return
  }
  output(`Forge API v${version}`)
  output('Optional entries (api --backend <name>): ' + backends.join(', '))
  for (const [exportName, entry] of Object.entries(exports)) output(`  ${exportName} (${entry.kind})`)
  output('Block recipes:')
  for (const id of Object.keys(blocks)) output(`  ${id}`)
}

function searchWords(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
}

// Consumer vocabulary for common tasks whose public export has a different name.
const componentIntents = {
  AlertDialog: 'confirmation dialog delete destructive action',
  Command: 'command palette keyboard shortcut global search',
  ContextMenu: 'right click context actions',
  Empty: 'no results empty state',
  Field: 'form field validation label error description',
  FileUpload: 'upload file drag drop dropzone',
  MessageScroller: 'chat conversation message composer',
  Pills: 'segmented control filters',
  Sheet: 'side panel settings overlay',
  Sidebar: 'side navigation app workspace',
  Table: 'data table sortable grid filters rows',
}

export function findForge({ query, json, skillSource, version, output = console.log }) {
  const terms = searchWords(query)
  if (!terms.length) throw new Error('Provide a component or recipe query for find.')
  const { entries: exports } = readReference(skillSource, 'api-reference.json', 'exports', version)
  const { entries: blocks } = readReference(skillSource, 'block-reference.json', 'blocks', version)
  const { backends } = JSON.parse(readFileSync(join(skillSource, 'primitive-api', 'index.json'), 'utf8'))
  const candidates = [
    ...Object.entries(exports).map(([name, entry]) => ({
      name, kind: entry.kind, entry: 'wss3-forge', docs: entry.docs, description: entry.description,
      command: 'npx wss3-forge api ' + name,
    })),
    ...Object.entries(backends).flatMap(([backend, names]) => Object.keys(names).map(name => ({
      name, kind: 'optional-export', entry: 'wss3-forge/' + backend,
      command: 'npx wss3-forge api ' + name + ' --backend ' + backend,
    }))),
    ...Object.entries(blocks).map(([name, block]) => ({
      name, title: block.title, description: block.description, categories: block.categories, kind: 'recipe',
      command: 'npx wss3-forge view ' + name,
    })),
  ]
  const matches = candidates.flatMap(candidate => {
    const name = searchWords(candidate.name)
    const intent = candidate.kind === 'component' || candidate.kind === 'optional-export' ? componentIntents[candidate.name] : undefined
    const metadata = searchWords([candidate.title, candidate.description, intent, ...(candidate.categories ?? [])]
      .filter(value => typeof value === 'string').join(' '))
    const scores = terms.map(term => name.includes(term) ? 4 : name.some(word => word.startsWith(term)) ? 2 : metadata.includes(term) ? 1 : 0)
    if (name.join('') === terms.join('')) return [{ candidate, score: 100 }]
    return scores.every(Boolean) ? [{ candidate, score: scores.reduce((sum, score) => sum + score, 0) }] : []
  }).sort((left, right) => right.score - left.score)
  const results = matches.map(match => match.candidate)
  if (json) output(JSON.stringify({ version, query, results }, null, 2))
  else if (!results.length) output('No matching Forge exports or recipes.')
  else for (const result of results) output(`${result.title ?? result.name} (${result.entry ?? result.kind})\n  ${result.command}`)
}
