#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const packed = spawnSync('npm', ['pack', '--dry-run', '--json'], {
  cwd: root,
  encoding: 'utf8',
  shell: process.platform === 'win32',
})
if (packed.status !== 0) {
  process.stderr.write(packed.stderr || packed.stdout)
  process.exit(packed.status || 1)
}

const files = JSON.parse(packed.stdout)[0].files.map(file => file.path)
const paths = new Set(files)
const errors = []
const entries = Object.entries(manifest.exports).flatMap(([entry, target]) =>
  Object.values(typeof target === 'string' ? { default: target } : target).map(file => [entry, file]))
entries.push(...Object.entries(manifest.bin).map(([name, file]) => [`bin:${name}`, file]))
for (const [entry, file] of entries) {
  if (!paths.has(file.replace(/^\.\//, ''))) errors.push(`Missing packed export ${entry}: ${file}`)
}

const forbiddenPath = /(^|\/)(?:\.env(?:\..*)?|\.git|node_modules|tests|templates|\.webba)(\/|$)|(^|\/)package-lock\.json$/
const forbiddenCopy = new RegExp([
  String.fromCharCode(0x2014),
  ['shad', 'cn'].join(''),
  ['chat', 'gpt'].join(''),
  ['generated', ' (?:by|with) ', '(?:chat', 'gpt|openai|claude|ai)'].join(''),
].join('|'), 'i')
for (const file of files) {
  if (forbiddenPath.test(file)) errors.push(`Unexpected packed path: ${file}`)
  if (!/\.(?:[cm]?js|tsx?|css|json|md|map)$/.test(file)) continue
  const content = readFileSync(join(root, file), 'utf8')
  if (forbiddenCopy.test(content)) errors.push(`Review copy in packed file: ${file}`)
}

const registry = JSON.parse(readFileSync(join(root, 'registry/index.json'), 'utf8'))
const api = JSON.parse(readFileSync(join(root, 'skills/forge/api-reference.json'), 'utf8'))
const blocks = JSON.parse(readFileSync(join(root, 'skills/forge/block-reference.json'), 'utf8'))
if (api.version !== manifest.version || blocks.version !== manifest.version) errors.push('Generated API versions do not match package.json.')
const componentsGuide = readFileSync(join(root, 'skills/forge/components.md'), 'utf8')
for (const line of componentsGuide.split(/\r?\n/)) {
  if (!/^- (?:Design tokens|Spacing|Breakpoints|Motion|Typing|Types for records):/.test(line)) continue
  for (const [, name] of line.matchAll(/`([A-Za-z][A-Za-z\d]*)`/g)) {
    if (!Object.hasOwn(api.exports, name)) errors.push(`Skill lists a missing root export: ${name}`)
  }
}
for (const item of registry.items) {
  if (item.forgeVersion !== `~${manifest.version}`) errors.push(`Stale registry version: ${item.name}`)
}
if (errors.length) {
  process.stderr.write(errors.join('\n') + '\n')
  process.exit(1)
}
console.log(`Release check passed for ${manifest.name}@${manifest.version}: ${files.length} packed files, ${entries.length} exports, ${registry.items.length} blocks.`)
