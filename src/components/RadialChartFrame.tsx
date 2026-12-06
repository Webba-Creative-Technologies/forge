import {
  useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent,
  type MouseEventHandler, type PointerEventHandler, type ReactNode,
} from 'react'
import { Button } from './Button'
import { ChartLegend, type ChartLegendItem } from './ChartLegend'
import { Table } from './Table'
import { Text } from './Typography'

export interface RadialChartPresentation {
  title: string
  summary?: string
  size?: number
  showLegend?: boolean
  showTooltip?: boolean
  /** Offer a disclosure with the source values. @default false */
  showTable?: boolean
  emptyLabel?: string
  className?: string
  style?: CSSProperties
}

export interface RadialChartRow {
  key: string
  label: string
  color: string
  description: string
  readout: ChartLegendItem[]
  cells: string[]
  legendValue?: string
}

interface MarkHandlers {
  onPointerMove?: PointerEventHandler<SVGElement>
  onClick?: MouseEventHandler<SVGElement>
}

interface RadialChartFrameProps extends RadialChartPresentation {
  rows: RadialChartRow[]
  hasMarks: boolean
  emptyLabel: string
  tableHeaders: string[]
  seriesLegend?: ChartLegendItem[]
  legendPlacement?: 'below' | 'beside'
  showCaption?: boolean
  showEmptyPlot?: boolean
  renderCenter?: (active: RadialChartRow | undefined) => ReactNode
  renderPlot: (activeKey: string | undefined, markHandlers: (key: string) => MarkHandlers) => ReactNode
}

const visuallyHidden: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, overflow: 'hidden',
  clipPath: 'inset(50%)', whiteSpace: 'nowrap',
}

export function categoryKey(label: string, occurrences: Map<string, number>) {
  const occurrence = occurrences.get(label) ?? 0
  occurrences.set(label, occurrence + 1)
  return JSON.stringify([label, occurrence])
}

export function RadialChartFrame({
  rows,
  title,
  summary,
  hasMarks,
  size = 220,
  showLegend = true,
  showTooltip = true,
  showTable = false,
  emptyLabel,
  tableHeaders,
  seriesLegend,
  legendPlacement = 'below',
  showCaption = true,
  showEmptyPlot = false,
  renderCenter,
  renderPlot,
  className,
  style,
}: RadialChartFrameProps) {
  const id = useId()
  const instructionsId = `${id}-instructions`
  const chartRef = useRef<HTMLElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const pointerPosition = useRef<{ x: number; y: number } | null>(null)
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [pinnedKey, setPinnedKey] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const selected = rows.find(row => row.key === selectedKey) ?? rows[0]
  const activeKey = dismissed ? null : hoveredKey ?? pinnedKey ?? focusedKey
  const active = showTooltip ? rows.find(row => row.key === activeKey) : undefined
  const diameter = Number.isFinite(size) && size > 0 ? size : 220
  const description = summary ?? (hasMarks ? `${rows.length} ${rows.length === 1 ? 'category' : 'categories'}.` : emptyLabel)
  const categoryLegend = showLegend && seriesLegend === undefined
  const hasPlot = hasMarks || showEmptyPlot
  const canInspect = hasPlot && rows.length > 0 && showTooltip
  const beside = legendPlacement === 'beside' && showLegend && (rows.length > 0 || !!seriesLegend?.length)

  useEffect(() => {
    if (pinnedKey && !rows.some(row => row.key === pinnedKey)) setPinnedKey(null)
    if (hoveredKey && !rows.some(row => row.key === hoveredKey)) setHoveredKey(null)
    if (!focusedKey) return
    const exists = rows.some(row => row.key === focusedKey)
    if (!exists) setFocusedKey(null)
    // React may remount a legend item after its category moves to another list position.
    const nextKey = exists ? focusedKey : selected?.key
    if (nextKey && document.activeElement === document.body) buttons.current.get(nextKey)?.focus()
  }, [rows, pinnedKey, hoveredKey, focusedKey, selected])

  useEffect(() => {
    if (!active) return
    function dismiss(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setPinnedKey(null)
        setDismissed(true)
      }
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [active])

  useEffect(() => {
    if (!pinnedKey) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !chartRef.current?.contains(event.target)) {
        setPinnedKey(null)
        setDismissed(true)
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [pinnedKey])

  function pin(key: string) {
    setSelectedKey(key)
    setHoveredKey(null)
    setPinnedKey(pinnedKey === key ? null : key)
    setDismissed(pinnedKey === key)
  }

  function markHandlers(key: string): MarkHandlers {
    if (!showTooltip) return {}
    return {
      onPointerMove(event) {
        if (event.pointerType === 'touch') return
        const previous = pointerPosition.current
        pointerPosition.current = { x: event.clientX, y: event.clientY }
        // Scrolling a keyboard-focused chart can retarget the stationary pointer.
        const moved = previous
          ? previous.x !== event.clientX || previous.y !== event.clientY
          : Boolean(event.movementX || event.movementY)
        if (focusedKey && !moved) return
        setHoveredKey(key)
        setDismissed(false)
      },
      onClick: () => pin(key),
    }
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index + rows.length - 1) % rows.length
        break
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % rows.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = rows.length - 1
        break
      case 'Escape':
        if (!active) return
        event.preventDefault()
        event.stopPropagation()
        setPinnedKey(null)
        setDismissed(true)
        return
      default:
        return
    }
    event.preventDefault()
    const key = rows[next].key
    setSelectedKey(key)
    setFocusedKey(key)
    setHoveredKey(null)
    setPinnedKey(null)
    setDismissed(false)
    if (categoryLegend) buttons.current.get(key)?.focus()
  }

  function focus(key: string) {
    setSelectedKey(key)
    setFocusedKey(key)
    setHoveredKey(null)
    if (pinnedKey && pinnedKey !== key) setPinnedKey(null)
    setDismissed(false)
  }

  return (
    <figure ref={chartRef} aria-labelledby={`${id}-title`} aria-describedby={`${id}-summary`} className={className}
      style={{ margin: 0, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-sm)', ...style }}
      onPointerLeave={() => setHoveredKey(null)}>
      <figcaption style={showCaption ? undefined : visuallyHidden}>
        <div id={`${id}-title`}><Text as="div" weight="semibold">{title}</Text></div>
        <div id={`${id}-summary`}><Text as="div" size="sm" color="secondary">{description}</Text></div>
      </figcaption>
      <div style={beside ? {
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'var(--spacing-md)',
      } : { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-sm)' }}>
        {hasPlot ? (
          <div style={{
            position: 'relative', width: '100%', maxWidth: diameter, justifySelf: 'center',
            flex: beside ? `0 1 ${diameter}px` : undefined,
          }}>
            {renderPlot(active?.key, markHandlers)}
            {renderCenter && <div style={{
              position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none',
            }}>{renderCenter(active)}</div>}
            {active && (
              <div role="tooltip" style={{
                position: 'absolute', zIndex: 1, insetInline: 0, bottom: '100%',
                padding: 'var(--spacing-sm)', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-dropdown)', boxShadow: 'var(--shadow-popover)', overflowWrap: 'anywhere',
              }}>
                <Text as="div" weight="semibold" size="sm">{active.label}</Text>
                <ChartLegend items={active.readout} layout="column" />
              </div>
            )}
          </div>
        ) : summary && <Text as="div" size="sm" color="secondary">{emptyLabel}</Text>}
        {canInspect && (
          <span id={instructionsId} style={visuallyHidden}>
            Use the arrow keys to browse categories. Home and End move to the first and last categories.
          </span>
        )}
        {hasPlot && rows.length > 0 && categoryLegend && (
          <div role="group" aria-label={`${title} categories`}>
            <ChartLegend layout={beside ? 'column' : 'row'} items={rows.map((row, index) => ({
              color: row.color,
              label: showTooltip ? (
                <Button key={row.key} ref={element => {
                  if (element) buttons.current.set(row.key, element)
                  else buttons.current.delete(row.key)
                }} variant="ghost" size="sm" compact type="button" style={{ minHeight: 44, minWidth: 44 }}
                  tabIndex={selected?.key === row.key ? 0 : -1}
                  aria-label={row.description}
                  aria-describedby={instructionsId}
                  aria-pressed={pinnedKey === row.key}
                  onFocus={() => focus(row.key)}
                  onBlur={() => setFocusedKey(null)}
                  onClick={() => pin(row.key)}
                  onKeyDown={event => move(event, index)}>
                  {row.label}
                </Button>
              ) : row.label,
              value: row.legendValue,
            }))} />
          </div>
        )}
        {hasPlot && showLegend && seriesLegend && <ChartLegend items={seriesLegend} />}
        {canInspect && !categoryLegend && selected && (
          <div>
            <Button variant="ghost" size="sm" type="button" style={{ minHeight: 44 }} aria-label={selected.description}
              aria-pressed={pinnedKey === selected.key} aria-describedby={instructionsId}
              onFocus={() => focus(selected.key)} onBlur={() => setFocusedKey(null)}
              onClick={() => pin(selected.key)} onKeyDown={event => move(event, rows.indexOf(selected))}>
              {selected.label}
            </Button>
          </div>
        )}
      </div>
      {showTable && rows.length > 0 && (
        <details>
          <summary style={{ cursor: 'pointer', color: 'var(--text-primary)' }}>View data table</summary>
          <Table compact aria-label={`${title} data`} headers={tableHeaders}
            rows={rows.map(row => [row.label, ...row.cells])} />
        </details>
      )}
    </figure>
  )
}
