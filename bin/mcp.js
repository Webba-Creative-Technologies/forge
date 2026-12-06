import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { findForge, runApiCommand } from './api.js'
import { runRegistryCommand } from './registry.js'
import { componentGuide } from './usage.js'

const guidance = {
  skill: 'SKILL.md',
  components: 'components.md',
  patterns: 'patterns.md',
  design: 'design.md',
  'anti-patterns': 'anti-patterns.md',
  accessibility: 'a11y.md',
  theming: 'theming.md',
  motion: 'motion.md',
  backends: 'primitive-backends.md',
}

function commandData(run, input) {
  let value
  run({ ...input, output: line => { value = JSON.parse(line) } })
  return value
}

function guidanceSection(markdown, section) {
  const lines = markdown.split(/\r?\n/)
  const normalize = heading => heading.replaceAll('`', '').trim().toLowerCase()
  let inCode = false
  let start
  let level
  for (const [index, line] of lines.entries()) {
    if (/^\s*```/.test(line)) inCode = !inCode
    if (inCode) continue
    const heading = /^(#{1,6})\s+(.+)$/.exec(line)
    if (!heading) continue
    if (start !== undefined && heading[1].length <= level) return lines.slice(start, index).join('\n').trimEnd()
    if (normalize(heading[2]) === normalize(section)) {
      start = index
      level = heading[1].length
    }
  }
  if (start === undefined) throw new Error('No matching guidance heading. Omit section to read the full topic.')
  return lines.slice(start).join('\n').trimEnd()
}

export async function serveForge({ version, skillSource, registryRoot, info }) {
  const projectRoot = info().project?.root ?? process.cwd()
  const server = new McpServer({ name: 'forge', version }, {
    instructions: 'Use forge_info and the project instructions first. Reuse an existing component or recipe, then inspect the exact contract in forge_api and the rules in forge_guidance. Preview recipes before applying the returned CLI command in the project.',
  })
  const string = z.string().trim().min(1).max(200)
  const catalog = { version, skillSource, json: true }
  const registry = (command, value, { dryRun = false, sourceTarget } = {}) => commandData(runRegistryCommand, {
    command, value, registryRoot, projectRoot, sourceTarget, flags: new Set(dryRun ? ['--json', '--dry-run'] : ['--json']),
  })
  const tool = (id, description, inputSchema, read) => {
    server.registerTool(id, {
      description, inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    }, args => {
      const data = read(args)
      const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2)
      return { content: [{ type: 'text', text }], ...(typeof data !== 'string' && { structuredContent: data }) }
    })
  }
  tool('forge_info', 'Identify the consuming project, installed Forge version, backends, skills and setup.', {}, info)
  tool('forge_find', 'Search installed Forge component exports, optional entries and bundled recipes by task or name.',
    { query: string, limit: z.number().int().min(1).max(100).default(20), offset: z.number().int().min(0).default(0) },
    ({ query, limit, offset }) => {
      const { results } = commandData(findForge, { ...catalog, query })
      return { version, query, total: results.length, offset, results: results.slice(offset, offset + limit) }
    })
  tool('forge_api', 'Read an exact component or recipe contract with imports, props, defaults, and related types.',
    { name: string, backend: string.optional() },
    ({ name, backend }) => commandData(runApiCommand, { ...catalog, name, backend }))
  tool('forge_list_recipes', 'Browse recipes by their name, category or description.',
    { query: string.optional() }, ({ query }) => registry('list', query))
  tool('forge_view_recipe', 'Inspect a bundled recipe, its dependencies and files. Pass a listed file target to read its source.',
    { name: string, file: string.optional() }, ({ name, file }) => registry('view', name, { sourceTarget: file }))
  tool('forge_plan_recipe', 'Preview installing a bundled recipe into this workspace, including conflicts and dependency checks.',
    { name: string }, ({ name }) => {
      const plan = registry('add', name, { dryRun: true })
      return { ...plan, projectRoot, ...(plan.canApply && { command: 'npx --no-install wss3-forge add ' + plan.name }) }
    })
  tool('forge_guidance', 'Read the installed skill, component usage, composition, design rules or anti-patterns.',
    { topic: z.enum([...Object.keys(guidance), 'component-guide']), section: string.optional() },
    ({ topic, section }) => {
      if (topic === 'component-guide') return { version, ...componentGuide(skillSource, section) }
      const markdown = readFileSync(join(skillSource, guidance[topic]), 'utf8')
      return section ? guidanceSection(markdown, section) : markdown
    })

  await server.connect(new StdioServerTransport())
}
