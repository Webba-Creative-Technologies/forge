import type { CSSProperties } from 'react'
import { createHighlighterCore, type GrammarState } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

const grammars = {
  shellscript: () => import('shiki/langs/shellscript.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
}
const aliases: Partial<Record<string, keyof typeof grammars>> = {
  bash: 'shellscript', sh: 'shellscript', shell: 'shellscript', zsh: 'shellscript',
  js: 'javascript', ts: 'typescript', md: 'markdown', py: 'python', yml: 'yaml',
}
const createEngine = () => createHighlighterCore({
  themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
  langs: [], engine: createJavaScriptRegexEngine({ forgiving: true }),
})
let engine: ReturnType<typeof createEngine> | undefined

export async function loadCodeGrammar(language: string) {
  const name = language.toLowerCase()
  const lang = Object.prototype.hasOwnProperty.call(aliases, name) ? aliases[name]! : name
  if (lang !== 'ansi' && !Object.prototype.hasOwnProperty.call(grammars, lang)) return null
  const highlighter = await (engine ??= createEngine())
  if (lang !== 'ansi' && !highlighter.getLoadedLanguages().includes(lang)) {
    await highlighter.loadLanguage(grammars[lang as keyof typeof grammars])
  }
  return function tokenize(source: string, previous?: GrammarState) {
    const { tokens } = highlighter.codeToTokens(source, {
      lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false, grammarState: previous,
    })
    return {
      lines: tokens.map(line => line.map((token, index) =>
        <span key={index} className="forge-code-token" style={token.htmlStyle as CSSProperties}>{token.content}</span>)),
      state: lang === 'ansi' ? undefined : highlighter.getLastGrammarState(tokens),
    }
  }
}
