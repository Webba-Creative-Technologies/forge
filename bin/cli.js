#!/usr/bin/env node

import { existsSync, mkdirSync, mkdtempSync, cpSync, writeFileSync, readFileSync, readdirSync, renameSync, rmSync } from 'fs'
import { resolve, dirname, join, relative } from 'path'
import { fileURLToPath } from 'url'
import { createInterface } from 'readline'
import { runRegistryCommand } from './registry.js'
import { findForge, runApiCommand } from './api.js'
import { projectInfo } from './project.js'
import { componentGuide } from './usage.js'
import { runDeslopCommand } from './deslop.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(__dirname, '..')
const pkg = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'))
const VERSION = pkg.version

const args = process.argv.slice(2)
const command = args[0]

const c = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
}
const check = `${c.green}✓${c.reset}`
const cross = `${c.red}✗${c.reset}`
const dot = `${c.cyan}●${c.reset}`
const warn = `${c.yellow}!${c.reset}`

function prompt(question) {
  return new Promise(resolveP => {
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    rl.on('close', () => resolveP(''))
    rl.question(question, ans => {
      resolveP(ans.trim().toLowerCase())
      rl.close()
    })
  })
}

function countFiles(dir) {
  let n = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) n += countFiles(join(dir, entry.name))
    else n += 1
  }
  return n
}

const skillSource = resolve(pkgRoot, 'skills', 'forge')

function parseArguments(tail) {
  const argumentNames = {
    '--backend': 'a primitive backend',
    '--target': 'claude or codex',
    '--agent': 'codex or claude',
    '--model': 'a model name',
    '--scope': 'a project file or directory'
  }
  const flags = new Set()
  const values = []
  const options = new Map()
  for (let index = 0; index < tail.length; index++) {
    const value = tail[index]
    const flag = value.split('=', 1)[0]
    if (Object.hasOwn(argumentNames, flag)) {
      if (flags.has(flag)) throw new Error(`Use ${flag} once.`)
      const argument = value === flag ? tail[++index] : value.slice(flag.length + 1)
      if (!argument || argument.startsWith('-')) throw new Error(`Specify ${argumentNames[flag]} after ${flag}.`)
      flags.add(flag)
      options.set(flag, argument)
    } else if (value.startsWith('-')) flags.add(value)
    else values.push(value)
  }
  return { flags, values, options }
}

function skillTarget(target = 'claude') {
  if (target !== 'claude' && target !== 'codex') {
    throw new Error(`Unknown skill target "${target}". Choose claude or codex.`)
  }
  const directory = target === 'codex' ? '.agents' : '.claude'
  const parent = join(process.cwd(), directory, 'skills')
  return {
    parent,
    destination: join(parent, 'forge'),
    path: `${directory}/skills/forge/`,
    flag: target === 'codex' ? ' --target codex' : '',
    invocation: target === 'codex' ? 'In Codex, use $forge to invoke the skill' : 'In Claude Code, type /forge to invoke the skill',
  }
}

function replaceSkill({ parent: skillParent, destination: skillDestination }) {
  mkdirSync(skillParent, { recursive: true })
  const staging = mkdtempSync(join(skillParent, '.forge-install-'))
  const next = join(staging, 'next')
  const previous = join(staging, 'previous')
  let installed = false
  try {
    cpSync(skillSource, next, { recursive: true })
    writeFileSync(join(next, '.version'), VERSION + '\n', 'utf8')
    if (existsSync(skillDestination)) renameSync(skillDestination, previous)
    try {
      renameSync(next, skillDestination)
      installed = true
    } catch (error) {
      if (existsSync(previous)) renameSync(previous, skillDestination)
      throw error
    }
  } finally {
    // Preserve the old copy if restoring it also failed.
    if (installed || !existsSync(previous)) rmSync(staging, { recursive: true, force: true })
  }
}

async function init(skill, flags) {
  if (!existsSync(skillSource)) throw new Error('Skills source not found inside wss3-forge. Reinstall the package.')

  if (flags.has('--dry-run')) {
    console.log(`Would ${existsSync(skill.destination) ? 'replace' : 'install'} ${skill.path} with v${VERSION}.`)
    return
  }

  console.log(`${c.bold}Forge skill installer${c.reset} ${c.dim}v${VERSION}${c.reset}`)
  console.log('')

  const force = flags.has('--force') || flags.has('--yes') || flags.has('-y')
  if (existsSync(skill.destination) && !force) {
    const answer = await prompt(`${warn} ${skill.path} already exists. Overwrite? (y/N) `)
    if (answer !== 'y' && answer !== 'yes') {
      console.log(`${c.gray}Skipped. Nothing was modified.${c.reset}`)
      return
    }
  }

  console.log(`${dot} Installing skill into ${c.cyan}${skill.path}${c.reset}`)
  replaceSkill(skill)
  const fileCount = countFiles(skill.destination)
  console.log(`${check} Copied ${fileCount} files`)
  console.log(`${check} Skill version: ${VERSION}`)
  console.log('')
  console.log(`${c.bold}Next steps${c.reset}`)
  console.log(`  1. Wrap your app in ${c.cyan}<ForgeProvider mode="dark">${c.reset}`)
  console.log(`  2. Import CSS: ${c.gray}import 'wss3-forge/styles'${c.reset}`)
  console.log(`  3. ${skill.invocation}`)
}

async function upgrade(skill, flags) {
  const versionFile = join(skill.destination, '.version')

  if (!existsSync(skill.destination)) {
    throw new Error(`No existing skill at ${skill.path}. Run npx wss3-forge init${skill.flag} first.`)
  }
  if (!existsSync(skillSource)) throw new Error('Skills source not found inside wss3-forge. Reinstall the package.')

  let installed = 'unknown'
  if (existsSync(versionFile)) {
    installed = readFileSync(versionFile, 'utf8').trim()
  }

  console.log(`${c.bold}Forge skill upgrade${c.reset}`)
  console.log(`  installed: ${c.gray}${installed}${c.reset}`)
  console.log(`  package:   ${c.gray}${VERSION}${c.reset}`)
  console.log('')

  if (installed === VERSION && !flags.has('--force')) {
    console.log(`${check} Skill is already at v${VERSION}. Nothing to do.`)
    console.log(`${c.gray}(use --force to re-copy anyway)${c.reset}`)
    return
  }

  if (flags.has('--dry-run')) {
    console.log(`Would replace ${skill.path} with v${VERSION}.`)
    return
  }
  replaceSkill(skill)
  console.log(`${check} Skill upgraded to v${VERSION}`)
}

const setupFolders = new Set(['src', 'app', 'pages', 'components'])
const excludedFolders = new Set(['node_modules', 'dist', 'build', 'coverage'])

function* sourceFiles(directory, root = false) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || excludedFolders.has(entry.name)) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory() && (!root || setupFolders.has(entry.name))) {
      yield* sourceFiles(path)
    } else if (entry.isFile() && /\.(tsx?|jsx?|mjs|cjs|css)$/.test(entry.name)) {
      yield path
    }
  }
}

function readSetup(projectRoot, inventory = false) {
  let provider
  let animations = false
  let motion = false
  let sourceCount = 0
  const entries = new Set()
  for (const path of sourceFiles(projectRoot, true)) {
    if (/\.config\./.test(path)) continue
    sourceCount++
    const content = readFileSync(path, 'utf8')
    if (!provider && /<ForgeProvider\b|createElement\(\s*ForgeProvider\b/.test(content)) provider = path
    const styles = /['"]wss3-forge\/styles['"]/.test(content)
    animations ||= styles || /['"]wss3-forge\/styles\/animations\.css['"]/.test(content)
    motion ||= styles || /['"]wss3-forge\/styles\/motion\.css['"]/.test(content)
    if (inventory) {
      for (const match of content.matchAll(/\b(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s*)['"](wss3-forge(?:\/[\w./-]+)?)['"]/g)) entries.add(match[1])
    } else if (provider && animations && motion) break
  }
  return { provider, animations, motion, sourceCount, ...(inventory && { entries: [...entries].sort() }) }
}

function doctor(skill) {
  const projectRoot = process.cwd()
  console.log(`${c.bold}Forge doctor${c.reset} ${c.dim}v${VERSION}${c.reset}`)
  console.log('')

  let ok = 0
  let issues = 0

  if (existsSync(join(skill.destination, 'SKILL.md'))) {
    const versionFile = join(skill.destination, '.version')
    const installed = existsSync(versionFile) ? readFileSync(versionFile, 'utf8').trim() : '(older install)'
    if (installed === VERSION) {
      console.log(`${check} Skill installed (v${installed}) at ${skill.path}`)
      ok++
    } else {
      console.log(`${warn} Skill installed (v${installed}), package is v${VERSION}. Run ${c.cyan}npx wss3-forge upgrade${skill.flag}${c.reset}`)
      issues++
    }
  } else {
    console.log(`${cross} Skill not installed. Run ${c.cyan}npx wss3-forge init${skill.flag}${c.reset}`)
    issues++
  }

  const setup = readSetup(projectRoot)
  if (setup.sourceCount) {
    if (setup.provider) {
      console.log(`${check} ForgeProvider found in ${c.gray}${relative(projectRoot, setup.provider).replace(/\\/g, '/')}${c.reset}`)
      ok++
    } else {
      console.log(`${cross} ForgeProvider not found. Wrap your app in <ForgeProvider>.`)
      issues++
    }

    if (setup.animations) { console.log(`${check} animations.css imported`); ok++ }
    else { console.log(`${warn} animations.css not imported. Add: ${c.gray}import 'wss3-forge/styles/animations.css'${c.reset}`); issues++ }
    if (setup.motion) { console.log(`${check} motion.css imported`); ok++ }
    else { console.log(`${warn} motion.css not imported. Add: ${c.gray}import 'wss3-forge/styles/motion.css'${c.reset}`); issues++ }
  } else {
    console.log(`${c.gray}- No application source files found, skipping source checks${c.reset}`)
  }

  console.log('')
  if (issues === 0) {
    console.log(`${check} All checks passed (${ok}/${ok}).`)
  } else {
    console.log(`${warn} ${issues} issue(s) to resolve. ${ok} check(s) passed.`)
    process.exitCode = 1
  }
}

function help() {
  console.log(`${c.bold}wss3-forge${c.reset} ${c.dim}v${VERSION}${c.reset}`)
  console.log('')
  console.log('Usage:')
  console.log(`  ${c.cyan}npx wss3-forge init${c.reset}      Install the Forge skill in this project`)
  console.log(`  ${c.cyan}npx wss3-forge upgrade${c.reset}   Re-sync the skill after updating wss3-forge`)
  console.log(`  ${c.cyan}npx wss3-forge doctor${c.reset}    Check that Forge is set up correctly`)
  console.log(`  ${c.cyan}npx wss3-forge api [name]${c.reset}            Look up package exports or exact recipe IDs`)
  console.log(`  ${c.cyan}npx wss3-forge info --json${c.reset}           Inspect the consuming project and installed Forge`)
  console.log(`  ${c.cyan}npx wss3-forge guide [slug]${c.reset}          Read component guidance and find the full Markdown guide`)
  console.log(`  ${c.cyan}npx wss3-forge mcp${c.reset}                   Serve the installed Forge API and registry over stdio`)
  console.log(`  ${c.cyan}npx wss3-forge find <query>${c.reset}         Find exports and recipes together`)
  console.log(`  ${c.cyan}npx wss3-forge list [query]${c.reset}          Browse bundled recipes`)
  console.log(`  ${c.cyan}npx wss3-forge search <query>${c.reset}        Find recipes by name, category or description`)
  console.log(`  ${c.cyan}npx wss3-forge view <recipe>${c.reset}         Show files and dependency requirements`)
  console.log(`  ${c.cyan}npx wss3-forge add <recipe>${c.reset}          Install a recipe into this project`)
  console.log(`  ${c.cyan}npx wss3-forge deslop${c.reset}                Prepare a UI cleanup task for your coding assistant`)
  console.log('')
  console.log('Flags:')
  console.log(`  ${c.gray}--dry-run${c.reset}            Preview init, upgrade, add or deslop without changes`)
  console.log(`  ${c.gray}--force${c.reset}              Replace on init or add, or re-copy a same-version skill on upgrade`)
  console.log(`  ${c.gray}--yes, -y${c.reset}            Skip the overwrite prompt on init`)
  console.log(`  ${c.gray}--target codex${c.reset}       Use .agents/skills/ for init, upgrade or doctor. Defaults to Claude in .claude/skills/`)
  console.log(`  ${c.gray}--agent codex|claude${c.reset} Launch the official interactive agent with deslop`)
  console.log(`  ${c.gray}--model <name>${c.reset}       Set that agent's specific model`)
  console.log(`  ${c.gray}--scope <path>${c.reset}       Limit deslop to a project file or directory`)
  console.log(`  ${c.gray}--json${c.reset}               Machine-readable output for api, info, guide, find and registry commands`)
  console.log('  --backend <name>       Inspect an optional package entry with api')
}

function getProjectInfo() {
  const backends = {
    'base-ui': ['@base-ui/react'],
    radix: ['radix-ui'],
    'radix/combobox': ['@base-ui/react'],
    'react-aria': ['react-aria-components'],
    'react-aria/drawer': ['react-aria-components'],
    recharts: ['recharts'],
    sonner: ['sonner'],
    'calendar-locales': ['react-day-picker'],
  }
  return projectInfo(process.cwd(), VERSION, root => readSetup(root, true), backends)
}

try {
  const { flags, values, options } = parseArguments(args.slice(1))
  const target = options.get('--target')
  const allowedFlags = {
    init: ['--force', '--yes', '-y', '--dry-run', '--target'],
    upgrade: ['--force', '--yes', '-y', '--dry-run', '--target'],
    doctor: ['--target'],
    api: ['--json', '--backend'],
    info: ['--json'],
    guide: ['--json'],
    mcp: [],
    find: ['--json'],
    list: ['--json'],
    search: ['--json'],
    view: ['--json'],
    add: ['--dry-run', '--force', '--json'],
    install: ['--dry-run', '--force', '--json'],
    deslop: ['--dry-run', '--agent', '--model', '--scope'],
  }
  if (Object.hasOwn(allowedFlags, command)) {
    for (const flag of flags) {
      if (flag !== '--help' && flag !== '-h' && !allowedFlags[command].includes(flag)) {
        throw new Error(`Unknown flag ${flag} for ${command}.`)
      }
    }
    if (['init', 'upgrade', 'doctor', 'info', 'mcp'].includes(command) && values.length) {
      throw new Error(`${command} does not accept project arguments. Run it from the project directory.`)
    }
    if (command === 'deslop' && values.length) throw new Error('Use --scope to point deslop at a project file or directory.')
  }
  if (!command || command === 'help' || command === '--help' || flags.has('--help') || flags.has('-h') || command === '-h') help()
  else if (command === '--version' || command === '-v') console.log(VERSION)
  else if (command === 'init') await init(skillTarget(target), flags)
  else if (command === 'upgrade') await upgrade(skillTarget(target), flags)
  else if (command === 'doctor') doctor(skillTarget(target))
  else if (command === 'info') console.log(JSON.stringify(getProjectInfo(), null, 2))
  else if (command === 'guide') {
    if (values.length > 1) throw new Error('Use one guide slug with guide.')
    const guide = componentGuide(skillSource, values[0])
    if (flags.has('--json')) console.log(JSON.stringify({ version: VERSION, ...guide }, null, 2))
    else if (guide.guides) console.log(guide.guides.join('\n'))
    else console.log([guide.docs, guide.choose, guide.compose, guide.check, guide.links.markdown].join('\n\n'))
  }
  else if (command === 'mcp') {
    const { serveForge } = await import('./mcp.js')
    await serveForge({ version: VERSION, skillSource, registryRoot: join(pkgRoot, 'registry'), info: getProjectInfo })
  }
  else if (command === 'find') findForge({ query: values.join(' '), json: flags.has('--json'), skillSource, version: VERSION })
  else if (command === 'deslop') runDeslopCommand({
    agent: options.get('--agent'),
    model: options.get('--model'),
    scope: options.get('--scope'),
    dryRun: flags.has('--dry-run'),
    version: VERSION
  })
  else if (command === 'api') {
    if (values.length > 1) throw new Error('Use one export name or recipe ID with api.')
    runApiCommand({ name: values[0], backend: options.get('--backend'), json: flags.has('--json'), skillSource, version: VERSION })
  }
  else if (['list', 'search', 'view', 'add', 'install'].includes(command)) {
    const query = command === 'list' || command === 'search'
    if (!query && values.length > 1) throw new Error(`Use one recipe name with ${command}.`)
    runRegistryCommand({ command, value: query ? values.join(' ') : values[0], flags, registryRoot: join(pkgRoot, 'registry') })
  } else {
    throw new Error(`Unknown command "${command}". Run wss3-forge --help for usage.`)
  }
} catch (error) {
  console.error(cross, error.message)
  process.exitCode = 1
}
