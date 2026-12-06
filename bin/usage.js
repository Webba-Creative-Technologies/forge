import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const sources = ['controls', 'display', 'interactions', 'layout']
const fields = ['choose', 'compose', 'check']
const docsOrigin = 'https://forge.webba-creative.com'

export function readComponentGuides(skillSource) {
  const guides = Object.create(null)
  for (const source of sources) {
    const file = 'usage-' + source + '.json'
    const entries = JSON.parse(readFileSync(join(skillSource, file), 'utf8'))
    for (const [slug, advice] of Object.entries(entries)) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || Object.hasOwn(guides, slug)) {
        throw new Error('Invalid or duplicate component guide ' + slug + ' in ' + file)
      }
      if (!advice || Object.keys(advice).length !== fields.length ||
        !fields.every(field => typeof advice[field] === 'string' && advice[field].trim())) {
        throw new Error('Incomplete usage guidance for ' + slug + ' in ' + file)
      }
      guides[slug] = advice
    }
  }
  return guides
}

export function componentGuide(skillSource, slug) {
  const guides = readComponentGuides(skillSource)
  if (!slug) return { guides: Object.keys(guides).sort() }
  const guidance = guides[slug]
  if (!guidance) throw new Error('Unknown Forge guide "' + slug + '". Run wss3-forge guide to list guide names.')
  const docs = slug === 'form' ? '/docs/forms' : '/docs/components/' + slug
  const links = {
    interactive: docsOrigin + docs,
    markdown: docsOrigin + docs + '.md',
  }
  return { slug, docs, links, ...guidance }
}
