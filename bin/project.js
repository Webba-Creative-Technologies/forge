import { readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative } from 'node:path'

function readOptional(path) {
  try {
    return readFileSync(path, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error
  }
}

function manifestAt(path) {
  const content = readOptional(path)
  return content && JSON.parse(content)
}

export function projectInfo(cwd, cliVersion, inspectSetup, backends) {
  let root = cwd
  let manifest
  while (!(manifest = manifestAt(join(root, 'package.json'))) && root !== dirname(root)) {
    root = dirname(root)
  }
  if (!manifest) return { cliVersion, project: null }

  const fromProject = createRequire(join(root, 'package.json'))
  const declared = { ...manifest.peerDependencies, ...manifest.devDependencies, ...manifest.dependencies }
  function installedPackage(name, resolver = fromProject) {
    for (const directory of resolver.resolve.paths(name) ?? []) {
      const path = join(directory, name, 'package.json')
      const pkg = manifestAt(path)
      if (pkg?.name === name) return { pkg, path }
    }
  }
  const forge = installedPackage('wss3-forge')
  const fromForge = forge && createRequire(realpathSync(forge.path))
  const skills = Object.fromEntries(['.agents', '.claude'].map(directory => {
    const location = directory + '/skills/forge'
    const installed = readOptional(join(root, location, 'SKILL.md')) !== undefined
    const version = installed ? readOptional(join(root, location, '.version'))?.trim() ?? null : null
    return [directory === '.agents' ? 'codex' : 'claude', { location, installed, version }]
  }))
  const setup = inspectSetup(root)
  const optionalEntries = Object.fromEntries(Object.entries(backends).map(([entry, dependencies]) => [
    entry, {
      exported: Boolean(forge?.pkg.exports?.['./' + entry]),
      dependencies: Object.fromEntries(dependencies.map(name => [name, installedPackage(name, fromForge)?.pkg.version ?? null])),
    },
  ]))
  return {
    cliVersion,
    project: {
      root,
      name: manifest.name ?? null,
      packageManager: manifest.packageManager ?? null,
      frameworks: Object.keys(declared).filter(name => ['react', 'next', 'vite', '@react-router/dev', '@remix-run/react', 'astro'].includes(name)),
      forge: { declared: declared['wss3-forge'] ?? null, installed: forge?.pkg.version ?? null, optionalEntries },
      skills,
      setup: { ...setup, provider: setup.provider ? relative(root, setup.provider).replaceAll('\\', '/') : null },
    },
  }
}
