import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { GrammarState } from 'shiki/core'
import type { loadCodeGrammar } from './codeGrammar'

type Tokenize = NonNullable<Awaited<ReturnType<typeof loadCodeGrammar>>>

/** Load syntax and theme assets only when this hook is used. */
export function useHighlightedCode(value: string, language = 'javascript'): ReactNode[] {
  const [loaded, setLoaded] = useState<{ language: string; tokenize: Tokenize } | null>(null)
  useEffect(() => {
    let active = true
    import('./codeGrammar').then(module => module.loadCodeGrammar(language)).then(tokenize => {
      if (active && tokenize) setLoaded({ language, tokenize })
    }).catch(() => { /* Source remains readable when a grammar cannot load. */ })
    return () => { active = false }
  }, [language])
  const tokenize = loaded?.language === language ? loaded.tokenize : undefined
  const source = value.replace(/\r\n/g, '\n').replace(/\n$/, '')
  // Only complete lines can be reused when a stream appends characters.
  const [cache, setCache] = useState<{ tokenize?: Tokenize; prefix: string; lines: ReactNode[]; state?: GrammarState }>({
    prefix: '', lines: [],
  })
  let current = cache
  if (cache.tokenize !== tokenize || !source.startsWith(cache.prefix)) current = { tokenize, prefix: '', lines: [] }
  const end = source.lastIndexOf('\n') + 1
  if (tokenize && end > current.prefix.length) {
    const chunk = source.slice(current.prefix.length, end - 1)
    const result = tokenize(chunk, current.state)
    current = { tokenize, prefix: source.slice(0, end), lines: current.lines.concat(result.lines), state: result.state }
  }
  if (current !== cache) setCache(current)
  return useMemo(() => tokenize
    ? [...current.lines, tokenize(source.slice(current.prefix.length), current.state).lines[0]]
    : source.split('\n'), [current, source, tokenize])
}
