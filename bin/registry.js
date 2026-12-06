import { lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const itemNamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const packageNamePattern = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function pathEntry(path) {
  return lstatSync(path, { throwIfNoEntry: false })
}

function checkedPath(root, entry) {
  if (typeof entry !== 'string' || !entry.split('/').every(part =>
    /^[a-z0-9_][a-z0-9._-]*$/i.test(part) && !part.endsWith('.') &&
    !/^(?:aux|con|nul|prn|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) {
    throw new Error(`Invalid registry file path: ${entry}`)
  }

  const parts = entry.split('/')
  let path = root
  for (const [index, part] of parts.entries()) {
    path = join(path, part)
    const stat = pathEntry(path)
    if (stat && (index === parts.length - 1 ? !stat.isFile() : !stat.isDirectory())) {
      throw new Error(`Registry path is not a regular file or directory: ${entry}`)
    }
  }
  return path
}

// Version 1 manifests use exact versions, caret and tilde ranges, or wildcard.
function parseVersion(text) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:\+[\w.-]+)?$/.exec(text)
  return match?.slice(1).map(Number)
}

function satisfies(actual, required) {
  if (required === '*') return true
  const release = parseVersion(actual)
  const minimum = parseVersion(required.replace(/^[~^]/, ''))
  if (!release || !minimum) return false
  const difference = release.findIndex((value, index) => value !== minimum[index])
  if (difference === -1) return true
  if (release[difference] < minimum[difference]) return false
  if (required.startsWith('~')) return difference === 2
  if (!required.startsWith('^') || difference === 0) return false
  return minimum[0] > 0 || (minimum[1] > 0 && difference === 2)
}

function installedVersion(projectRoot, name) {
  const fromProject = createRequire(join(projectRoot, 'package.json'))
  for (const directory of fromProject.resolve.paths(name) ?? []) {
    try {
      const manifest = readJson(join(directory, name, 'package.json'))
      if (manifest.name === name) return manifest.version
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error
    }
  }
}

function loadRegistry(registryRoot) {
  const registry = readJson(join(registryRoot, 'index.json'))
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.items)) {
    throw new Error('Unsupported Forge registry schema.')
  }
  const names = new Set()
  for (const item of registry.items) {
    if (!item || !itemNamePattern.test(item.name) || names.has(item.name) ||
      typeof item.title !== 'string' || typeof item.description !== 'string' ||
      !Array.isArray(item.categories) || item.categories.some(category => typeof category !== 'string') ||
      typeof item.forgeVersion !== 'string' || !item.dependencies ||
      typeof item.dependencies !== 'object' || Array.isArray(item.dependencies) || !Array.isArray(item.files) || !item.files.length) {
      throw new Error(`Invalid registry item: ${item?.name ?? '(missing name)'}`)
    }
    names.add(item.name)
    for (const [name, range] of Object.entries({ ...item.dependencies, 'wss3-forge': item.forgeVersion })) {
      if (!packageNamePattern.test(name) || (range !== '*' &&
        (typeof range !== 'string' || !parseVersion(range.replace(/^[~^]/, ''))))) {
        throw new Error(`Invalid registry dependency: ${name} ${range}`)
      }
    }
  }
  return registry
}

function listItems(items, query) {
  const terms = (query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(item => {
    const searchable = [item.name, item.title, item.description, ...item.categories].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })
}

function makePlan(item, registryRoot, projectRoot) {
  const targets = new Set()
  const files = item.files.map(file => {
    const source = checkedPath(registryRoot, file.path)
    const target = checkedPath(projectRoot, file.target)
    const key = file.target.toLowerCase()
    if (targets.has(key)) throw new Error(`Duplicate registry target: ${file.target}`)
    targets.add(key)
    const content = readFileSync(source)
    const current = pathEntry(target) ? readFileSync(target) : undefined
    const action = !current ? 'create' : content.equals(current) ? 'unchanged' : 'replace'
    return { path: file.path, target: file.target, content, current, action }
  })
  const dependencies = Object.entries({ ...item.dependencies, 'wss3-forge': item.forgeVersion }).map(([name, required]) => {
    const installed = installedVersion(projectRoot, name) ?? null
    return { name, required, installed, compatible: installed !== null && satisfies(installed, required) }
  })
  return { files, dependencies }
}

function replaceFile(path, content) {
  const staging = mkdtempSync(join(dirname(path), '.forge-write-'))
  try {
    const stagedFile = join(staging, 'file')
    writeFileSync(stagedFile, content)
    renameSync(stagedFile, path)
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

function applyPlan(files, projectRoot) {
  const applied = []
  try {
    for (const file of files) {
      if (file.action === 'unchanged') continue
      const path = checkedPath(projectRoot, file.target)
      mkdirSync(dirname(path), { recursive: true })
      if (file.action === 'create') writeFileSync(path, file.content, { flag: 'wx' })
      else {
        if (!pathEntry(path) || !readFileSync(path).equals(file.current)) {
          throw new Error(`File changed while applying plan: ${file.target}`)
        }
        replaceFile(path, file.content)
      }
      applied.push(file)
    }
  } catch (error) {
    for (const file of applied.reverse()) {
      const path = checkedPath(projectRoot, file.target)
      if (!pathEntry(path) || !readFileSync(path).equals(file.content)) continue
      if (file.current) replaceFile(path, file.current)
      else unlinkSync(path)
    }
    throw error
  }
}

export function runRegistryCommand({ command, value, flags, registryRoot, projectRoot = process.cwd(), output = console.log, sourceTarget }) {
  const registry = loadRegistry(registryRoot)
  const json = flags.has('--json')
  if (command === 'list' || command === 'search') {
    if (command === 'search' && !value?.trim()) throw new Error('Pass a search query, for example: wss3-forge search status')
    const items = listItems(registry.items, value)
    if (json) output(JSON.stringify({ schemaVersion: registry.schemaVersion, items }, null, 2))
    else if (items.length) items.forEach(item => output(`${item.name}  ${item.description}`))
    else output('No matching Forge recipes.')
    return
  }

  if (!value) throw new Error(`Pass a recipe name, for example: wss3-forge ${command} status-summary`)
  const item = registry.items.find(item => item.name === value)
  if (!item) throw new Error(`Unknown Forge recipe "${value}". Run wss3-forge list to see available recipes.`)

  if (command === 'view') {
    if (json) {
      const source = sourceTarget === undefined ? undefined : item.files.find(file => file.target === sourceTarget)
      if (sourceTarget !== undefined && !source) throw new Error('Choose a file target listed in the recipe.')
      const file = source && { target: source.target, content: readFileSync(checkedPath(registryRoot, source.path), 'utf8') }
      output(JSON.stringify({ schemaVersion: registry.schemaVersion, item, ...(file && { file }) }, null, 2))
    }
    else {
      output(`${item.title} (${item.name})\n${item.description}`)
      output(`Forge: ${item.forgeVersion}`)
      for (const [name, version] of Object.entries(item.dependencies)) output(`Dependency: ${name}@${version}`)
      for (const file of item.files) output(`File: ${file.target}`)
    }
    return
  }

  const dryRun = flags.has('--dry-run')
  const force = flags.has('--force')
  const { files, dependencies } = makePlan(item, registryRoot, projectRoot)
  const conflicts = files.filter(file => file.action === 'replace').map(file => file.target)
  const missing = dependencies.filter(dependency => !dependency.compatible)
  const canApply = missing.length === 0 && (force || conflicts.length === 0)

  if (!dryRun && !canApply) {
    const details = [
      ...(!force && conflicts.length ? [`Files already exist: ${conflicts.join(', ')}. Use --force to replace them.`] : []),
      ...(missing.length ? [`Install compatible project dependencies: ${missing.map(dependency =>
        `${dependency.name}@${dependency.required}${dependency.installed ? ` (installed ${dependency.installed})` : ''}`).join(', ')}.`] : []),
    ]
    throw new Error(details.join(' '))
  }
  if (!dryRun) applyPlan(files, projectRoot)

  const displayFiles = files.map(({ path, target, action }) => ({ path, target, action }))
  if (json) output(JSON.stringify({
    schemaVersion: registry.schemaVersion, name: item.name, dryRun, canApply, dependencies, conflicts, files: displayFiles,
  }, null, 2))
  else {
    output(`${dryRun ? 'Preview' : 'Installed'}: ${item.title}`)
    for (const { target, action } of displayFiles) output(`  ${action.padEnd(10)} ${target}`)
    if (dryRun && !force && conflicts.length) output('Use --force to replace existing files.')
    if (missing.length) output(`Required in the project: ${missing.map(item => `${item.name}@${item.required}`).join(', ')}`)
  }
}
