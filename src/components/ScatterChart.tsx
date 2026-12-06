import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ChartLegend } from './ChartLegend'
import { Table } from './Table'
import { Text } from './Typography'
import type { ChartValueAxisOptions } from './CartesianChart'
import { chartColor, chartDomain, chartRatio, finiteChartValue, formatChartValue, type ChartDomain, type ChartSeries } from './chartData'

export interface ScatterPoint {
  /** Stable identity within this series. Omit for static, ordered data. */
  id?: string | number
  label?: string
  x: number | null
  y: number | null
}

export interface ScatterSeries extends Omit<ChartSeries, 'kind'> {
  data: readonly ScatterPoint[]
}

export interface ScatterAxisOptions extends ChartValueAxisOptions {
  /** Ascending finite bounds. Points outside the domain remain in the data table. */
  domain?: ChartDomain
  unit?: string
}

export interface ScatterChartProps {
  title: string
  summary?: string
  series: readonly ScatterSeries[]
  xAxis?: ScatterAxisOptions
  yAxis?: ScatterAxisOptions
  width?: number | string
  height?: number
  showLegend?: boolean
  showTooltip?: boolean
  /** Offer a disclosure with the source coordinates. @default false */
  showTable?: boolean
  emptyLabel?: string
  className?: string
  style?: CSSProperties
}

const AXIS_FONT_SIZE = 12
const HIT_SIZE = 24
const visuallyHidden: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap',
}

function ticksFor(domain: ChartDomain, axis: ScatterAxisOptions | undefined, fallbackCount: number) {
  const requested = axis?.tickCount ?? fallbackCount
  const count = Number.isFinite(requested) ? Math.max(2, Math.min(12, Math.floor(requested))) : fallbackCount
  const [min, max] = domain
  return Array.from({ length: count }, (_, index) => {
    const ratio = index / (count - 1)
    return { ratio, label: formatChartValue(min * (1 - ratio) + max * ratio, axis) }
  })
}

function shortenLabel(label: string, availableWidth: number) {
  const limit = Math.max(1, Math.floor(availableWidth / (AXIS_FONT_SIZE * 0.63)))
  const characters = Array.from(label)
  return characters.length <= limit ? label : `${characters.slice(0, limit - 1).join('')}…`
}

function hasPair<T extends { x: number | null; y: number | null }>(point: T): point is T & { x: number; y: number } {
  return point.x !== null && point.y !== null
}

export function ScatterChart({
  title, summary, series, xAxis, yAxis, width = '100%', height = 240, showLegend = true,
  showTooltip = true, showTable = false, emptyLabel = 'No data to display.', className, style,
}: ScatterChartProps) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const [measuredWidth, setMeasuredWidth] = useState<number>()
  const [rovingKey, setRovingKey] = useState<string | null>(null)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [pinnedKey, setPinnedKey] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const model = useMemo(() => {
    const keys = new Set<string>()
    const entries = series.flatMap(item => {
      if (keys.has(item.key)) return []
      const index = keys.size
      keys.add(item.key)
      return [{
        ...item,
        label: item.label ?? item.key,
        color: item.color ?? chartColor(index),
        shape: index % 2 ? 'square' as const : 'dot' as const,
      }]
    })
    const allPoints = entries.flatMap(item => {
      const occurrences = new Map<string, number>()
      const yFormat = item.formatValue !== undefined || item.unit !== undefined ? item : yAxis
      return item.data.map((datum, index) => {
        const identity = JSON.stringify([datum.id ?? null, datum.id === undefined ? index : null])
        const occurrence = occurrences.get(identity) ?? 0
        occurrences.set(identity, occurrence + 1)
        const x = finiteChartValue(datum.x)
        const y = finiteChartValue(datum.y)
        return {
          key: JSON.stringify([item.key, identity, occurrence]), series: item, label: datum.label ?? `Point ${index + 1}`,
          x, y, xText: formatChartValue(x, xAxis), yText: formatChartValue(y, yFormat),
        }
      })
    })
    const completePoints = allPoints.filter(hasPair)
    const xDomain = chartDomain(completePoints.map(point => point.x), false, xAxis?.domain)
    const yDomain = chartDomain(completePoints.map(point => point.y), false, yAxis?.domain)
    const visiblePoints = completePoints.filter(point =>
      point.x >= xDomain[0] && point.x <= xDomain[1] && point.y >= yDomain[0] && point.y <= yDomain[1],
    )
    return { entries, allPoints, visiblePoints, xDomain, yDomain }
  }, [series, xAxis, yAxis])

  const { allPoints, entries, visiblePoints, xDomain, yDomain } = model
  const hasPoints = visiblePoints.length > 0
  const pointsByKey = useMemo(() => new Map(visiblePoints.map(point => [point.key, point])), [visiblePoints])
  const activeKey = dismissed ? null : hoveredKey ?? focusedKey ?? pinnedKey
  const active = activeKey === null ? undefined : pointsByKey.get(activeKey)
  const tabKey = rovingKey !== null && pointsByKey.has(rovingKey) ? rovingKey : visiblePoints[0]?.key
  const tooltipVisible = showTooltip && active !== undefined

  useEffect(() => {
    const node = panel.current
    if (!node) return
    setMeasuredWidth(node.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setMeasuredWidth(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasPoints])

  useEffect(() => {
    if (hoveredKey !== null && !pointsByKey.has(hoveredKey)) setHoveredKey(null)
    if (pinnedKey !== null && !pointsByKey.has(pinnedKey)) setPinnedKey(null)
    if (focusedKey === null) return
    const replacement = pointsByKey.has(focusedKey) ? focusedKey : tabKey
    if (!pointsByKey.has(focusedKey)) setFocusedKey(null)
    if (replacement && document.activeElement === document.body) buttons.current.get(replacement)?.focus({ preventScroll: true })
  }, [focusedKey, hoveredKey, pinnedKey, pointsByKey, tabKey])

  useEffect(() => {
    if (!tooltipVisible) return
    function dismissOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setDismissed(true)
        setPinnedKey(null)
      }
    }
    document.addEventListener('keydown', dismissOnEscape)
    return () => document.removeEventListener('keydown', dismissOnEscape)
  }, [tooltipVisible])

  useEffect(() => {
    if (pinnedKey === null) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) {
        setPinnedKey(null)
        setDismissed(true)
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [pinnedKey])

  function onPointKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = Math.max(0, index - 1)
        break
      case 'ArrowRight':
      case 'ArrowDown':
        next = Math.min(visiblePoints.length - 1, index + 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = visiblePoints.length - 1
        break
      case 'Escape':
        if (active) {
          event.preventDefault()
          event.stopPropagation()
          setDismissed(true)
          setPinnedKey(null)
        }
        return
      default:
        return
    }
    event.preventDefault()
    setDismissed(false)
    setHoveredKey(null)
    setPinnedKey(null)
    buttons.current.get(visiblePoints[next].key)?.focus({ preventScroll: true })
  }

  const chartWidth = Math.max(1, measuredWidth ?? (typeof width === 'number' && Number.isFinite(width) ? width : 640))
  const chartHeight = Number.isFinite(height) ? Math.max(80, height) : 240
  const xTicks = ticksFor(xDomain, xAxis, chartWidth < 360 ? 4 : 6)
  const yTicks = ticksFor(yDomain, yAxis, 5)
  const showXLabels = chartWidth >= 120 && xAxis?.showLabels !== false
  const showYLabels = chartWidth >= 120 && yAxis?.showLabels !== false
  const yTextWidth = Math.max(...yTicks.map(tick => Array.from(tick.label).length)) * AXIS_FONT_SIZE * 0.64
  const axisPadding = Math.min(HIT_SIZE, chartWidth * 0.15)
  const left = showYLabels ? Math.min(chartWidth * 0.35, Math.max(axisPadding, yTextWidth + 12)) : axisPadding
  const right = chartWidth - axisPadding
  const top = HIT_SIZE / 2
  const bottom = chartHeight - (showXLabels ? 26 : HIT_SIZE / 2)
  const plotWidth = right - left
  const plotHeight = bottom - top
  const xPosition = (value: number) => left + chartRatio(value, xDomain) * plotWidth
  const yPosition = (value: number) => bottom - chartRatio(value, yDomain) * plotHeight
  const maxXLabelWidth = Math.max(...xTicks.map(tick => Array.from(tick.label).length)) * AXIS_FONT_SIZE * 0.64
  const xLabelStride = Math.max(1, Math.ceil(maxXLabelWidth / (plotWidth / (xTicks.length - 1))))
  const xTitle = xAxis?.label ?? 'X'
  const yTitle = yAxis?.label ?? 'Y'
  const defaultSummary = `${visiblePoints.length} plotted ${visiblePoints.length === 1 ? 'point' : 'points'} across ${entries.length} series.`
  const tooltipWidth = Math.min(chartWidth, 240)

  return (
    <figure aria-labelledby={`${id}-title`} aria-describedby={`${id}-summary`} className={className} style={{
      position: 'relative', margin: 0, width, maxWidth: '100%', minWidth: 0, display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-sm)', ...style,
    }}>
      <figcaption>
        <div id={`${id}-title`}><Text as="div" weight="semibold">{title}</Text></div>
        <div id={`${id}-summary`}><Text as="div" size="sm" color="secondary">{summary ?? defaultSummary}</Text></div>
      </figcaption>
      {showLegend && hasPoints && <ChartLegend items={entries} />}
      {hasPoints ? <div ref={panel} style={{ position: 'relative', height: chartHeight, minWidth: 0 }}
        onPointerLeave={() => setHoveredKey(null)}>
        <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%"
          preserveAspectRatio="none" style={{ display: 'block' }}>
          {yTicks.map(({ ratio, label }) => {
            const y = bottom - ratio * plotHeight
            return <g key={ratio}>
              {yAxis?.showGrid !== false && <line x1={left} x2={right} y1={y} y2={y} stroke="var(--border-color)" />}
              {showYLabels && <text x={left - 5} y={y} textAnchor="end" dominantBaseline="middle" fontSize={AXIS_FONT_SIZE}
                fill="var(--text-secondary)">{shortenLabel(label, left - 5)}</text>}
            </g>
          })}
          {xTicks.map(({ ratio, label }, index) => {
            const x = left + ratio * plotWidth
            return <g key={ratio}>
              {xAxis?.showGrid !== false && <line x1={x} x2={x} y1={top} y2={bottom} stroke="var(--border-color)" />}
              {showXLabels && index % xLabelStride === 0 && <text x={x} y={chartHeight - 6} textAnchor="middle"
                fontSize={AXIS_FONT_SIZE} fill="var(--text-secondary)">
                {shortenLabel(label, Math.min(2 * x, 2 * (chartWidth - x)) - 4)}
              </text>}
            </g>
          })}
          {visiblePoints.map(point => {
            const x = xPosition(point.x)
            const y = yPosition(point.y)
            const mark = { fill: point.series.color, stroke: 'var(--bg-primary)', strokeWidth: 1 }
            return point.series.shape === 'dot'
              ? <circle key={point.key} cx={x} cy={y} r={4.5} {...mark} />
              : <rect key={point.key} x={x - 4} y={y - 4} width={8} height={8} rx={1} {...mark} />
          })}
          {tooltipVisible && active && <circle cx={xPosition(active.x)} cy={yPosition(active.y)} r={8} fill="none"
            stroke="var(--focus-ring)" strokeWidth={2} />}
        </svg>
        {showTooltip && <>
          <span id={`${id}-instructions`} style={visuallyHidden}>Use the arrow keys to browse points in series order. Home and End move to the first and last points.</span>
          <div role="group" aria-label={`${title} values`} aria-describedby={`${id}-instructions`}>
            {visiblePoints.map((point, index) => <button key={point.key} type="button" tabIndex={point.key === tabKey ? 0 : -1}
              ref={element => {
                if (element) buttons.current.set(point.key, element)
                else buttons.current.delete(point.key)
              }}
              aria-label={`${point.series.label}. ${point.label}. ${xTitle}: ${point.xText}. ${yTitle}: ${point.yText}`}
              aria-pressed={point.key === pinnedKey}
              style={{
                position: 'absolute', left: `${xPosition(point.x) / chartWidth * 100}%`, top: yPosition(point.y),
                transform: 'translate(-50%, -50%)',
                width: HIT_SIZE, height: HIT_SIZE, border: 0, borderRadius: '50%', background: 'transparent', padding: 0,
                cursor: 'pointer', outlineColor: 'var(--focus-ring)', outlineOffset: -2, zIndex: point.key === tabKey ? 1 : undefined,
              }}
              onFocus={() => {
                setFocusedKey(point.key)
                setRovingKey(point.key)
                setHoveredKey(null)
                setDismissed(false)
              }}
              onBlur={() => setFocusedKey(null)}
              onPointerEnter={event => {
                if (event.pointerType !== 'touch') {
                  setHoveredKey(point.key)
                  setDismissed(false)
                }
              }}
              onClick={() => {
                setDismissed(point.key === pinnedKey)
                setPinnedKey(point.key === pinnedKey ? null : point.key)
              }}
              onKeyDown={event => onPointKeyDown(event, index)} />)}
          </div>
          {tooltipVisible && active && <div role="tooltip" style={{
            position: 'absolute', bottom: '100%', zIndex: 2,
            left: Math.min(Math.max(xPosition(active.x) - tooltipWidth / 2, 0), chartWidth - tooltipWidth),
            boxSizing: 'border-box', width: tooltipWidth, maxWidth: '100%', maxHeight: chartHeight - 12,
            overflow: 'auto', overflowWrap: 'anywhere', padding: 'var(--spacing-sm)', background: 'var(--bg-dropdown)',
            borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', color: 'var(--text-primary)',
          }}>
            <Text as="div" size="sm" weight="semibold">{active.label}</Text>
            <ChartLegend items={[active.series]} />
            <Text as="div" size="sm">{xTitle}: {active.xText}</Text>
            <Text as="div" size="sm">{yTitle}: {active.yText}</Text>
          </div>}
        </>}
      </div> : <Text as="div" color="secondary" size="sm">{emptyLabel}</Text>}
      {hasPoints && (xAxis?.label || yAxis?.label) && <Text as="div" color="secondary" size="xs">
        {[xAxis?.label, yAxis?.label].filter(Boolean).join(' · ')}
      </Text>}
      {showTable && allPoints.length > 0 && <details>
        <summary style={{ cursor: 'pointer', color: 'var(--text-primary)' }}>View data table</summary>
        <Table compact aria-label={`${title} data`} headers={['Series', 'Point', xTitle, yTitle]}
          rows={allPoints.map(point => [point.series.label, point.label, point.xText, point.yText])} />
      </details>}
    </figure>
  )
}
