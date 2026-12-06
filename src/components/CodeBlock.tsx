import '../styles/code-block.css'
import { useClipboardFeedback } from '../hooks/useClipboardFeedback'
import { forwardRef, useMemo, type ComponentType, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { Button, type ButtonProps } from './Button'
import { Copy16Regular, Checkmark16Regular, Code16Regular } from '@fluentui/react-icons'

// SIMPLE SYNTAX HIGHLIGHTING (no dependencies)
const SYNTAX_PATTERNS: Record<string, { pattern: RegExp; className: string }[]> = {
  javascript: [
    { pattern: /(\/\/.*$)/gm, className: 'comment' },
    { pattern: /(\/\*[\s\S]*?\*\/)/g, className: 'comment' },
    { pattern: /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, className: 'string' },
    { pattern: /\b(const|let|var|function|return|if|else|for|while|class|import|export|from|default|async|await|try|catch|throw|new|this|super|extends|static|get|set)\b/g, className: 'keyword' },
    { pattern: /\b(true|false|null|undefined|NaN|Infinity)\b/g, className: 'constant' },
    { pattern: /\b(\d+\.?\d*)\b/g, className: 'number' },
    { pattern: /\b([A-Z][a-zA-Z0-9]*)\b/g, className: 'class' },
    { pattern: /(\w+)(?=\s*\()/g, className: 'function' }
  ],
  typescript: [
    { pattern: /(\/\/.*$)/gm, className: 'comment' },
    { pattern: /(\/\*[\s\S]*?\*\/)/g, className: 'comment' },
    { pattern: /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, className: 'string' },
    { pattern: /\b(const|let|var|function|return|if|else|for|while|class|import|export|from|default|async|await|try|catch|throw|new|this|super|extends|static|get|set|type|interface|enum|implements|private|public|protected|readonly)\b/g, className: 'keyword' },
    { pattern: /\b(true|false|null|undefined|NaN|Infinity)\b/g, className: 'constant' },
    { pattern: /:\s*(string|number|boolean|any|void|never|unknown|object)\b/g, className: 'type' },
    { pattern: /\b(\d+\.?\d*)\b/g, className: 'number' },
    { pattern: /\b([A-Z][a-zA-Z0-9]*)\b/g, className: 'class' },
    { pattern: /(\w+)(?=\s*\()/g, className: 'function' }
  ],
  css: [
    { pattern: /(\/\*[\s\S]*?\*\/)/g, className: 'comment' },
    { pattern: /([.#][\w-]+)/g, className: 'selector' },
    { pattern: /([\w-]+)(?=\s*:)/g, className: 'property' },
    { pattern: /:\s*([^;{}]+)/g, className: 'value' },
    { pattern: /(@[\w-]+)/g, className: 'keyword' }
  ],
  html: [
    { pattern: /(<!--[\s\S]*?-->)/g, className: 'comment' },
    { pattern: /(<\/?[\w-]+)/g, className: 'tag' },
    { pattern: /([\w-]+)(?==)/g, className: 'attribute' },
    { pattern: /=(['"])(.*?)\1/g, className: 'string' }
  ],
  json: [
    { pattern: /("(?:[^"\\]|\\.)*")\s*:/g, className: 'property' },
    { pattern: /:\s*("(?:[^"\\]|\\.)*")/g, className: 'string' },
    { pattern: /\b(true|false|null)\b/g, className: 'constant' },
    { pattern: /\b(-?\d+\.?\d*)\b/g, className: 'number' }
  ],
  bash: [
    { pattern: /(#.*$)/gm, className: 'comment' },
    { pattern: /(['"])((?:\\.|(?!\1)[^\\])*)\1/g, className: 'string' },
    { pattern: /\b(if|then|else|fi|for|do|done|while|case|esac|function|return|exit|export|source)\b/g, className: 'keyword' },
    { pattern: /(\$[\w{][^}\s]*}?)/g, className: 'variable' }
  ]
}

const SYNTAX_COLORS: Record<string, string> = {
  comment: '#6b7280',
  string: '#10b981',
  keyword: '#a855f7',
  constant: '#f59e0b',
  number: '#06b6d4',
  class: '#f472b6',
  function: '#60a5fa',
  type: '#06b6d4',
  selector: '#f472b6',
  property: '#60a5fa',
  value: '#10b981',
  tag: '#a855f7',
  attribute: '#f59e0b',
  variable: '#06b6d4'
}

function highlightCode(code: string, language: string): ReactNode {
  if (!Object.prototype.hasOwnProperty.call(SYNTAX_PATTERNS, language)) return code
  const patterns = SYNTAX_PATTERNS[language]

  // Collect all matches with their positions
  interface Match {
    start: number
    end: number
    text: string
    className: string
  }

  const matches: Match[] = []

  patterns.forEach(({ pattern, className }) => {
    // Reset lastIndex for global patterns
    pattern.lastIndex = 0
    let match
    while ((match = pattern.exec(code)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        className
      })
      // Prevent infinite loops with zero-width matches
      if (match[0].length === 0) break
    }
  })

  // Sort by start position, then by length (longer matches first)
  matches.sort((a, b) => a.start - b.start || b.end - a.end)

  // Filter out overlapping matches (keep first/longest)
  const filtered: Match[] = []
  let lastEnd = 0
  for (const m of matches) {
    if (m.start >= lastEnd) {
      filtered.push(m)
      lastEnd = m.end
    }
  }

  // Build result string
  const result: ReactNode[] = []
  let pos = 0
  for (const m of filtered) {
    // Add unhighlighted text before this match
    result.push(code.slice(pos, m.start))
    // Add highlighted match
    const color = 'var(--forge-syntax-' + m.className + ', ' + (SYNTAX_COLORS[m.className] || 'inherit') + ')'
    result.push(<span key={m.start} style={{ color }}>{m.text}</span>)
    pos = m.end
  }
  // Add remaining text
  result.push(code.slice(pos))

  return result
}

// CODE BLOCK
export interface CodeBlockProps extends ComponentPropsWithoutRef<'div'> {
  code?: string
  /** @default 'javascript' */
  language?: string
  /** @default true */
  showLineNumbers?: boolean
  /** @default true */
  copyable?: boolean
  /** @default true */
  showLanguage?: boolean
  /** @default [] */
  highlightLines?: number[]
  maxHeight?: number | string
  /** @default 'default' */
  size?: 'default' | 'sm'
  /** @default 'default' */
  variant?: 'default' | 'destructive' | null
  /** @default false */
  wrap?: boolean
  /** @default 1 */
  startLine?: number
}

function useBasicCodeLines(code: string, language = 'javascript') {
  return useMemo(() => {
    const aliases: Record<string, string> = { ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript', sh: 'bash', shell: 'bash' }
    const name = language.toLowerCase()
    const grammar = Object.prototype.hasOwnProperty.call(aliases, name) ? aliases[name] : name
    return code.split(/\r?\n/).map(line => highlightCode(line, grammar))
  }, [code, language])
}

export const CodeBlockHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function CodeBlockHeader(props, ref) {
  return <div data-slot="code-block-header" {...props} ref={ref} />
})
export const CodeBlockTitle = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function CodeBlockTitle(props, ref) {
  return <div data-slot="code-block-title" {...props} ref={ref} />
})
export const CodeBlockActions = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function CodeBlockActions(props, ref) {
  return <div data-slot="code-block-actions" {...props} ref={ref} />
})
export const CodeBlockFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function CodeBlockFooter(props, ref) {
  return <div data-slot="code-block-footer" {...props} ref={ref} />
})

export function useCodeClipboard(value: string, label = 'Copy code') {
  const { status, copy } = useClipboardFeedback(value)
  return {
    copy,
    attributes: { 'aria-label': status === 'copied' ? 'Copied' : label, 'data-slot': 'code-block-copy-button', 'data-copied': status === 'copied' || undefined },
    icon: status === 'copied' ? <Checkmark16Regular /> : <Copy16Regular />,
    announcement: <span role="status" className="forge-code-copy-status">{status === 'copied' ? 'Copied to clipboard' : status === 'failed' ? 'Copy failed' : ''}</span>,
  }
}

type CopyButtonProps = Omit<ButtonProps, 'value' | 'children' | 'size' | 'variant'> & {
  value: string; children?: React.ReactNode; size?: ButtonProps['size'] | null; variant?: ButtonProps['variant'] | null
}
export const CodeBlockCopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CodeBlockCopyButton({
  value, onClick, children, variant, size, 'aria-label': label, ...props
}, ref) {
  const clipboard = useCodeClipboard(value, label)
  return <><Button ref={ref} type="button" variant={variant ?? 'ghost'} size={size ?? 'icon-xs'} {...clipboard.attributes} {...props} onClick={event => {
    onClick?.(event)
    if (!event.defaultPrevented) void clipboard.copy()
  }}>{children ?? clipboard.icon}</Button>{clipboard.announcement}</>
})

export const CodeBlockContent = forwardRef<HTMLPreElement, ComponentPropsWithoutRef<'pre'> & { wrap?: boolean; lineNumbers?: boolean; startLine?: number }>(function CodeBlockContent(
  { wrap = false, lineNumbers = false, startLine = 1, children, style, ...props }, ref
) {
  return <pre ref={ref} dir="ltr" tabIndex={0} data-slot="code-block-content" data-wrap={wrap} data-line-numbers={lineNumbers}
    style={{ counterReset: 'forge-code-line ' + (startLine - 1), ...style }} {...props}>
    <code data-slot="code-block-code">{lineNumbers && typeof children === 'string'
      ? children.replace(/\r?\n$/, '').split(/\r?\n/).map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
      : children}</code>
  </pre>
})

export const CodeBlockLine = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'> & {
  variant?: 'default' | 'highlighted' | 'added' | 'removed' | null
}>(function CodeBlockLine({ variant = 'default', children, ...props }, ref) {
  return <span ref={ref} data-slot="code-block-line" data-variant={variant} {...props}><span data-slot="code-block-line-content">{children}</span></span>
})

type SurfaceProps = CodeBlockProps & { copyControl: ComponentType<{ value: string; 'aria-label'?: string }> }
export const CodeBlockSurface = forwardRef<HTMLDivElement, SurfaceProps>(function CodeBlockSurface({
  copyControl: CopyControl,
  code, language = 'javascript', showLineNumbers = true, copyable = true, showLanguage = true, title,
  highlightLines = [], maxHeight, size = 'default', variant = 'default', wrap = false, startLine = 1, children, ...props
}, ref) {
  const lines = useBasicCodeLines(code ?? '', language)
  return <div ref={ref} data-slot="code-block" data-size={size} data-variant={variant} {...props}>
    {code === undefined ? children : <>
      {(title || showLanguage || copyable) && <CodeBlockHeader>
        {(title || showLanguage) && <CodeBlockTitle><Code16Regular />{title || language}</CodeBlockTitle>}
        {copyable && <CodeBlockActions><CopyControl value={code} aria-label="Copy" /></CodeBlockActions>}
      </CodeBlockHeader>}
      <CodeBlockContent lineNumbers={showLineNumbers} wrap={wrap} startLine={startLine} style={{ maxHeight }}>
        {lines.map((line, index) => <CodeBlockLine key={index} variant={highlightLines.includes(index + startLine) ? 'highlighted' : 'default'}>{line}</CodeBlockLine>)}
      </CodeBlockContent>
    </>}
  </div>
})

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(props, ref) {
  return <CodeBlockSurface {...props} ref={ref} copyControl={CodeBlockCopyButton} />
})

// // INLINE CODE
interface InlineCodeProps {
  children: string
  copyable?: boolean
}

export function InlineCode({ children, copyable = false }: InlineCodeProps) {
  const clipboard = useCodeClipboard(children, 'Copy ' + children)
  const code = <code data-slot="inline-code">{children}</code>
  if (!copyable) return code
  return <>
    <button type="button" data-slot="inline-code-copy" aria-label={clipboard.attributes['aria-label']}
      onClick={clipboard.copy}>{code}{clipboard.attributes['data-copied'] && <Checkmark16Regular aria-hidden="true" />}</button>
    {clipboard.announcement}
  </>
}

// CODE DIFF (simple version)
interface CodeDiffProps {
  oldCode: string
  newCode: string
  language?: string
  showLineNumbers?: boolean
}

export function CodeDiff({
  oldCode,
  newCode,
  language = 'javascript',
  showLineNumbers = true
}: CodeDiffProps) {
  const oldLines = oldCode.split('\n')
  const newLines = newCode.split('\n')

  // Simple line-by-line diff
  const maxLines = Math.max(oldLines.length, newLines.length)
  const diffLines: { type: 'same' | 'add' | 'remove'; content: string }[] = []

  for (let i = 0; i < maxLines; i++) {
    const oldLine = oldLines[i]
    const newLine = newLines[i]

    if (oldLine === newLine) {
      diffLines.push({ type: 'same', content: oldLine || '' })
    } else {
      if (oldLine !== undefined) {
        diffLines.push({ type: 'remove', content: oldLine })
      }
      if (newLine !== undefined) {
        diffLines.push({ type: 'add', content: newLine })
      }
    }
  }

  const colors = {
    add: { bg: 'rgba(16, 185, 129, 0.1)', border: '#10b981', prefix: '+' },
    remove: { bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', prefix: '-' },
    same: { bg: 'transparent', border: 'transparent', prefix: ' ' }
  }

  return (
    <div
      className="animate-fadeIn"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
        maxWidth: '100%',
        width: '100%',
        minWidth: 0
      }}
    >
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <pre style={{
          margin: 0,
          padding: '0.75rem',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.75rem',
          lineHeight: 1.6
        }}>
          <code>
            {diffLines.map((line, index) => {
              const { bg, border, prefix } = colors[line.type]

              return (
                <div
                  key={index}
                  className="animate-fadeIn"
                  style={{
                    animationDelay: `${index * 20}ms`,
                    animationFillMode: 'backwards',
                    display: 'flex',
                    backgroundColor: bg,
                    marginLeft: '-0.75rem',
                    marginRight: '-0.75rem',
                    paddingLeft: '0.75rem',
                    paddingRight: '0.75rem',
                    borderLeft: `3px solid ${border}`
                  }}
                >
                  <span style={{
                    width: 16,
                    flexShrink: 0,
                    color: line.type === 'add' ? '#10b981' : line.type === 'remove' ? '#ef4444' : 'var(--text-muted)',
                    userSelect: 'none'
                  }}>
                    {prefix}
                  </span>
                  {showLineNumbers && (
                    <span style={{
                      width: 28,
                      flexShrink: 0,
                      textAlign: 'right',
                      paddingRight: '0.75rem',
                      color: 'var(--text-muted)',
                      userSelect: 'none',
                      opacity: 0.5
                    }}>
                      {index + 1}
                    </span>
                  )}
                  <span
                    style={{ flex: 1, whiteSpace: 'pre', minWidth: 0 }}
                  >{highlightCode(line.content || ' ', language)}</span>
                </div>
              )
            })}
          </code>
        </pre>
      </div>
    </div>
  )
}

export { useHighlightedCode } from './useHighlightedCode'
