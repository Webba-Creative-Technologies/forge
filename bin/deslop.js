import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { constants } from 'node:os'
import { delimiter, isAbsolute, join, relative, resolve, sep } from 'node:path'

const agentPackages = {
  codex: '@openai/codex',
  claude: '@anthropic-ai/claude-code'
}

const privatePath = /(?:^|[/\\])(?:\.git|\.env(?:\.[^/\\]+)?|\.npmrc|\.netrc)(?:[/\\]|$)|\.(?:pem|key|pfx|p12)$/i

function isWithin(root, child) {
  const path = relative(root, child)
  return path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path)
}

function validatedScope(root, scope) {
  if (!scope) return '.'
  if (/[\u0000-\u001f\u007f]/.test(scope)) throw new Error('Scope must be a project file or directory.')
  const path = resolve(root, scope)
  if (!isWithin(root, path) || privatePath.test(relative(root, path))) {
    throw new Error('Scope must point to application files inside the current project.')
  }
  if (!existsSync(path)) throw new Error('The selected scope does not exist in this project.')
  const realPath = realpathSync(path)
  if (!isWithin(root, realPath) || privatePath.test(relative(root, realPath))) {
    throw new Error('Scope must point to application files inside the current project.')
  }
  const entry = statSync(realPath)
  if (!entry.isFile() && !entry.isDirectory()) throw new Error('Scope must be a project file or directory.')
  return relative(root, path).split(sep).join('/') || '.'
}

function buildPrompt(scope, version) {
  return `Modernize the user interface in the current project using the Forge React design system. Review the implementation, make the relevant changes, and verify the result.

Scope: ${JSON.stringify(scope)} relative to the current project. Only change UI in this scope and any shared provider or stylesheet setup required for it. Follow the project's instructions. Preserve the product, routes, data contracts, integrations, existing user changes, and working interactions. Do not re-platform the app. If it cannot use React 18 or newer, explain the compatibility constraint and give an adaptation plan.

Use the installed wss3-forge package and its actual version as the source of truth. This prompt was prepared by Forge ${version}. If Forge is absent, use the project's package manager to add it with normal approvals. Read the installed package's AGENTS.md and skills/forge/anti-patterns.md, especially Before writing UI and Generated interface review. The default npm path is node_modules/wss3-forge/. Read the skills/forge/SKILL.md file to find the task-specific references.

From the owning workspace, run npx wss3-forge info --json and inspect the project's existing Forge imports. Run npx wss3-forge find "<task>" --json to discover components and installable compositions together. Verify imports, required parts, props, defaults and variants with npx wss3-forge api <export> --json or the installed references and TypeScript declarations. For an optional entry already used by the project, pass --backend and verify availability in the workspace. Review recipes with api <recipe-id> and view <recipe-id>, then preview the files with add <recipe-id> --dry-run. Import an installed block from the path returned by the registry. Compose verified components for gaps in ready-made blocks. Keep one ForgeProvider at the application root and load wss3-forge/styles. Verify approved Fluent UI 2 icon exports.

Build around the user's task and real content. Remove generic marketing filler, repeated badges, decorative numbering, gratuitous gradients, shadows, or effects, and placeholder controls that cannot perform their stated action. Use Forge layout, typography and tokens. Keep cards distinct from their immediate backdrop, controls sized for their content, data tables wide enough, selected tabs neutral, and the accent restrained. Give each independent task at most one primary action. Use secondary for other visible actions. Reserve ghost for contextual tools such as an overflow trigger and outline for transparent controls that need a visible edge. Give each dialog or sheet one visible dismiss control. Preserve focus, provide accessible names, and handle meaningful loading, empty, and error states.

Inspect relevant source only. Keep credentials, private records, and environment files out of the request, commands, diffs, and report. Use fixtures for testing. Work in small, scoped edits and use the agent's usual permission prompts. Do not publish, deploy, commit, reset the worktree, or overwrite unrelated changes.

Run the project's available type, build, and test checks. Exercise the actual workflows including a failure or retry. Check narrow layouts, keyboard, both themes, and reduced motion where applicable. Report the changed files, the results actually verified, and any remaining checks.`
}

function resolveWindowsAgent(agent) {
  for (const pathEntry of (process.env.PATH ?? '').split(delimiter)) {
    if (!pathEntry) continue
    const directory = pathEntry.replace(/^"|"$/g, '')
    const executable = join(directory, agent + '.exe')
    if (existsSync(executable) && statSync(executable).isFile()) return [executable]

    // A global npm install places the shim beside node_modules. A local install uses .bin.
    // Run the known package's Node entry point directly so the prompt never passes through cmd.exe.
    if (!existsSync(join(directory, agent + '.cmd'))) continue
    for (const modules of [join(directory, 'node_modules'), resolve(directory, '..')]) {
      const packageRoot = join(modules, agentPackages[agent])
      const manifest = join(packageRoot, 'package.json')
      if (!existsSync(manifest)) continue
      const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
      const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.[agent]
      if (pkg.name !== agentPackages[agent] || typeof bin !== 'string' || !/\.[cm]?js$/i.test(bin)) continue
      const entry = resolve(packageRoot, bin)
      if (isWithin(packageRoot, entry) && existsSync(entry) && statSync(entry).isFile()) return [process.execPath, entry]
    }
  }
  return []
}

export function runDeslopCommand({ agent, model, scope, dryRun, version, projectRoot = process.cwd() }) {
  if (agent && !Object.hasOwn(agentPackages, agent)) throw new Error('Choose codex or claude for --agent, or omit it to print a portable prompt.')
  if (model && (!agent || /[\u0000-\u001f\u007f]/.test(model))) throw new Error('Use --model with --agent codex or --agent claude.')

  const root = realpathSync(projectRoot)
  const prompt = buildPrompt(validatedScope(root, scope), version)
  if (!agent || dryRun) {
    console.log(prompt)
    return
  }

  const [program, ...prefix] = process.platform === 'win32' ? resolveWindowsAgent(agent) : [agent]
  const missing = () => new Error(`The ${agent} CLI was not found on PATH. Install or sign in to the official CLI, or omit --agent to print the prompt.`)
  if (!program) throw missing()
  const args = model ? ['--model', model, prompt] : [prompt]
  const child = spawnSync(program, [...prefix, ...args], { cwd: root, stdio: 'inherit', shell: false })
  if (child.error?.code === 'ENOENT') throw missing()
  if (child.error) throw child.error
  process.exitCode = child.status ?? (128 + (constants.signals[child.signal] ?? 1))
}
