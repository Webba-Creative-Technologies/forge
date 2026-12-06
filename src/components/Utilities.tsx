/// <reference lib="es2022.intl" />
import { forwardRef, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Checkmark20Regular, Copy20Regular, ErrorCircle20Regular } from '@fluentui/react-icons'
import { useClipboardFeedback } from '../hooks/useClipboardFeedback'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import { TooltipTrigger, TooltipContent } from './TooltipParts'
import type { CopyFeedbackProps } from './CopyButton'
import '../styles/copy-button.css'

// WATERMARK
export interface WatermarkProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Text repeated across the content. Each array entry starts a new line. */
  text?: string | readonly string[]
  /** Logo URL. If loading fails, the text is displayed instead. */
  image?: string
  /** Image width in CSS pixels. */
  width?: number
  /** Image height in CSS pixels. */
  height?: number
  fontSize?: number
  color?: string
  opacity?: number
  rotate?: number
  /** Horizontal and vertical space between rotated marks. */
  gap?: readonly [number, number]
  /** Position of the first mark. Defaults to half the gap on each axis. */
  offset?: readonly [number, number]
  zIndex?: number
}

export const Watermark = forwardRef<HTMLDivElement, WatermarkProps>(function Watermark({
  children, text, image, width = 120, height = 64, fontSize = 16, color = 'var(--text-muted)',
  opacity = 0.15, rotate = -22, gap = [100, 100], offset, zIndex = 10, style, ...props
}, ref) {
  const patternId = useId()
  const [failedImage, setFailedImage] = useState<string>()
  const showImage = Boolean(image && image !== failedImage)
  const label = typeof text === 'string' ? text : text?.join('\n') ?? ''
  const lines = useMemo(() => label.split(/\r?\n/), [label])
  const size = Number.isFinite(fontSize) ? Math.max(1, fontSize) : 16
  const lineHeight = size * 1.25
  const [measuredWidth, setMeasuredWidth] = useState(0)

  useBrowserLayoutEffect(() => {
    setFailedImage(undefined)
  }, [image])

  useBrowserLayoutEffect(() => {
    if (!label || showImage) return
    const context = document.createElement('canvas').getContext('2d')
    if (!context) return
    context.font = size + 'px sans-serif'
    setMeasuredWidth(lines.reduce((longest, line) => Math.max(longest, context.measureText(line).width), 0))
  }, [label, lines, size, showImage])

  const markWidth = showImage ? width : measuredWidth || size * lines.reduce((max, line) => Math.max(max, line.length), 1)
  const markHeight = showImage ? height : lineHeight * lines.length
  // Reserve the rotated footprint so a long line or a tall logo stays inside its tile.
  const angle = rotate * Math.PI / 180
  const cos = Math.abs(Math.cos(angle))
  const sin = Math.abs(Math.sin(angle))
  const horizontalGap = Math.max(0, gap[0])
  const verticalGap = Math.max(0, gap[1])
  const tileWidth = Math.max(1, Math.ceil(markWidth * cos + markHeight * sin) + horizontalGap)
  const tileHeight = Math.max(1, Math.ceil(markWidth * sin + markHeight * cos) + verticalGap)
  const patternX = offset ? offset[0] - horizontalGap / 2 : 0
  const patternY = offset ? offset[1] - verticalGap / 2 : 0
  // Keep the wrapper as the containing block for the absolute SVG.
  const position = style?.position === 'static' ? 'relative' : style?.position ?? 'relative'

  return (
    <div {...props} ref={ref} style={{ isolation: 'isolate', ...style, position }}>
      {children}
      {(showImage || label) && (
        <svg aria-hidden="true" focusable="false" width="100%" height="100%"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', userSelect: 'none', borderRadius: 'inherit', opacity, zIndex }}>
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width={tileWidth} height={tileHeight}
              x={patternX} y={patternY}>
              <g transform={`translate(${tileWidth / 2}, ${tileHeight / 2}) rotate(${rotate})`}>
                {showImage ? (
                  <image href={image} x={-width / 2} y={-height / 2} width={width} height={height}
                    preserveAspectRatio="xMidYMid meet" onError={() => setFailedImage(image)} />
                ) : (
                  <text fill={color} fontSize={size} fontFamily="sans-serif" fontWeight="normal"
                    textAnchor="middle" dominantBaseline="central">
                    {lines.map((line, index) => (
                      <tspan key={index} x={0} y={(index - (lines.length - 1) / 2) * lineHeight}>{line}</tspan>
                    ))}
                  </text>
                )}
              </g>
            </pattern>
          </defs>
          {/* Start positive offsets at their first tile, without painting earlier repeats. */}
          <rect x={Math.max(0, patternX)} y={Math.max(0, patternY)} width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      )}
    </div>
  )
})

// HIGHLIGHT (text highlighting)
export interface HighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children' | 'dangerouslySetInnerHTML'> {
  text: string
  /** One literal term, or several terms. At the same starting position the longest term wins. */
  query: string | readonly string[]
  highlightColor?: string
  highlightBg?: string
  caseSensitive?: boolean
  /** Ignore combining accents during matching while displaying the original text. */
  ignoreAccents?: boolean
  /** Require both ends of a term to be outside Unicode letters, numbers, marks and connector punctuation. */
  wholeWord?: boolean
}

function withoutAccents(value: string) {
  return value.normalize('NFD').replace(/(?=\p{M})\p{Diacritic}/gu, '')
}

function accentSearchText(text: string) {
  let searchable = ''
  const starts: number[] = []
  const ends: number[] = []
  // A decomposed accent belongs to its original base, including when it ends a match.
  for (const match of text.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const start = match.index!
    const folded = withoutAccents(match[0])
    searchable += folded
    for (let i = 0; i < folded.length; i++) {
      starts.push(start)
      ends.push(start + match[0].length)
    }
  }
  return { searchable, starts, ends }
}

export const Highlight = forwardRef<HTMLSpanElement, HighlightProps>(function Highlight({
  text, query, highlightColor = 'var(--text-primary)', highlightBg = 'rgba(255, 220, 0, 0.4)',
  caseSensitive = false, ignoreAccents = false, wholeWord = false, ...props
}, ref) {
  const ranges = useMemo(() => {
    const input = typeof query === 'string' ? [query] : query
    const terms = [...new Set(input.map(term => ignoreAccents ? withoutAccents(term) : term))]
      .filter(term => term.trim()).sort((a, b) => b.length - a.length)
    if (!terms.length || !text) return []

    const alternatives = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
    const word = '[\\p{L}\\p{N}\\p{M}\\p{Pc}]'
    const pattern = wholeWord ? '(?<!' + word + ')(?:' + alternatives + ')(?!' + word + ')' : alternatives
    const matcher = new RegExp(pattern, caseSensitive ? 'gu' : 'giu')
    const folded = ignoreAccents ? accentSearchText(text) : undefined
    const matches: { start: number; end: number }[] = []
    for (const match of (folded?.searchable ?? text).matchAll(matcher)) {
      const index = match.index!
      const limit = index + match[0].length
      const start = folded ? folded.starts[index] : index
      const end = folded ? folded.ends[limit - 1] : limit
      if (!matches.length || start >= matches[matches.length - 1].end) matches.push({ start, end })
    }
    return matches
  }, [text, query, caseSensitive, ignoreAccents, wholeWord])

  const content: ReactNode[] = []
  let previous = 0
  for (const { start, end } of ranges) {
    if (start > previous) content.push(text.slice(previous, start))
    content.push(<mark key={start} style={{
      backgroundColor: highlightBg, color: highlightColor, font: 'inherit', padding: 0, borderRadius: 2,
    }}>{text.slice(start, end)}</mark>)
    previous = end
  }
  if (previous < text.length) content.push(text.slice(previous))
  return <span {...props} ref={ref}>{content}</span>
})

// TEXT TRUNCATE (with expand)
interface TextTruncateProps {
  text: string
  maxLines?: number
  maxLength?: number
  expandLabel?: string
  collapseLabel?: string
  className?: string
  style?: React.CSSProperties
}

export function TextTruncate({
  text,
  maxLength,
  maxLines = maxLength === undefined ? 3 : undefined,
  expandLabel = 'Voir plus',
  collapseLabel = 'Voir moins',
  className,
  style
}: TextTruncateProps) {
  const [expanded, setExpanded] = useState(false)
  const [lineOverflow, setLineOverflow] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const contentId = useId()
  const lines = maxLines && Number.isFinite(maxLines) ? Math.max(0, Math.floor(maxLines)) : 0
  const excerpt = useMemo(() => {
    if (maxLength === undefined || !Number.isFinite(maxLength) || maxLength < 0 || text.length <= maxLength) return text
    const limit = Math.floor(maxLength)
    // Older runtimes can still count code points without splitting surrogate pairs.
    if (typeof Intl.Segmenter !== 'function') return Array.from(text).slice(0, limit).join('')
    // Keep an entire grapheme, including joined emoji and combining accents.
    let count = 0
    for (const { index } of new Intl.Segmenter().segment(text)) {
      if (count++ === limit) return text.slice(0, index)
    }
    return text
  }, [text, maxLength])
  const shortened = excerpt !== text

  useBrowserLayoutEffect(() => {
    const node = content.current
    if (!node || !lines || shortened) {
      setLineOverflow(false)
      return
    }
    function measure() {
      if (!node || !node.clientWidth) return
      // Check the collapsed layout even when the reader has opened the passage.
      const previous = node.style.webkitLineClamp
      node.style.webkitLineClamp = String(lines)
      const overflow = node.scrollHeight > node.clientHeight
      node.style.webkitLineClamp = previous
      setLineOverflow(overflow)
      if (!overflow) setExpanded(false)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    document.fonts?.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [text, lines, shortened])

  return (
    <div className={className} style={{ minWidth: 0, ...style }}>
      <div
        ref={content}
        id={contentId}
        style={{
          display: lines ? '-webkit-box' : 'block',
          WebkitLineClamp: expanded || !lines ? undefined : lines,
          WebkitBoxOrient: 'vertical',
          overflow: expanded ? 'visible' : 'hidden',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
        }}
      >
        {expanded || !shortened ? text : excerpt + '…'}
      </div>
      {(shortened || lineOverflow) && (
        <Button
          type="button" variant="ghost" size="sm" compact
          aria-expanded={expanded} aria-controls={contentId}
          onClick={() => setExpanded(value => !value)}
          style={{ marginBlockStart: 4 }}
        >
          {expanded ? collapseLabel : expandLabel}
        </Button>
      )}
    </div>
  )
}

// COPY TEXT
export interface CopyTextProps extends CopyFeedbackProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onCopy' | 'type' | 'disabled'> {
  /** Exact string to place on the clipboard, including whitespace. */
  text: string
  /** Inline display content. Defaults to text. */
  children?: ReactNode
}

export const CopyText = forwardRef<HTMLButtonElement, CopyTextProps>(function CopyText({
  text, children, onCopy, onCopyError, successLabel = 'Copied!', errorLabel = 'Copy failed',
  timeout = 2000, onClick, ...props
}, ref) {
  const { status, copy } = useClipboardFeedback(text, timeout, onCopy, onCopyError)
  const [dismissed, setDismissed] = useState(false)
  const feedback = status === 'copied' ? successLabel : status === 'failed' ? errorLabel : undefined
  const Icon = status === 'copied' ? Checkmark20Regular : status === 'failed' ? ErrorCircle20Regular : Copy20Regular
  return <>
    <Tooltip open={Boolean(feedback) && !dismissed}>
      <TooltipTrigger asChild>
        <button {...props} type="button" ref={ref} data-slot="copy-text" data-state={status}
          onClick={event => {
            onClick?.(event)
            if (event.defaultPrevented) return
            setDismissed(false)
            void copy()
          }}>
          <span className="forge-copy-status">Copy </span>
          <span data-slot="copy-text-value">{children ?? text}</span>
          <Icon aria-hidden="true" data-copy-icon="" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={4} collisionPadding={8} onEscapeKeyDown={() => setDismissed(true)}>
        {feedback}
      </TooltipContent>
    </Tooltip>
    <span role="status" className="forge-copy-status">{feedback}</span>
  </>
})
