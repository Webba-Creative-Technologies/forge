import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { ChartLegend } from './ChartLegend'
import { Table } from './Table'
import { Text } from './Typography'
import { chartRatio, formatChartValue, resolveChartData, type ChartBarLayout, type ChartDatum, type ChartDomain, type ChartSeries } from './chartData'

export interface ChartThreshold {
  value: number
  label: string
  color?: string
}

export interface ChartCategoryAxisOptions {
  label?: string
  showLabels?: boolean
  formatLabel?: (label: string) => string
}

export interface ChartValueAxisOptions {
  label?: string
  showLabels?: boolean
  showGrid?: boolean
  tickCount?: number
  formatValue?: (value: number) => string
}

export interface CartesianChartProps {
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  title: string
  summary?: string
  /** Place a control beside the caption; it wraps beneath the caption on narrow surfaces. */
  headerAction?: ReactNode
  domain?: ChartDomain
  /** Place bars side by side, stack values by sign, or normalize each side to 100%. */
  barLayout?: ChartBarLayout
  /** Connect line and area points directly or step halfway between categories. @default 'linear' */
  interpolation?: 'linear' | 'step'
  /** Fill area marks with a constant tint or a vertical fade. @default 'solid' */
  areaFill?: 'solid' | 'gradient'
  thresholds?: readonly ChartThreshold[]
  xAxis?: ChartCategoryAxisOptions
  yAxis?: ChartValueAxisOptions
  width?: number | string
  height?: number
  showLegend?: boolean
  showTooltip?: boolean
  /** Offer a disclosure with the source values. @default false */
  showTable?: boolean
  emptyLabel?: string
  categoryLabel?: string
  className?: string
  style?: CSSProperties
}

const AXIS_FONT_SIZE = 12
const THRESHOLD_COLOR = 'var(--text-secondary)'
const LINE_DASHES = [undefined, '6 3', '2 3', '8 3 2 3']
const EMPTY_THRESHOLDS: readonly ChartThreshold[] = []
const percentageFormatter = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })
const formatShare = (value: number) => percentageFormatter.format(value / 100)
const visuallyHidden: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, overflow: 'hidden',
  clipPath: 'inset(50%)', whiteSpace: 'nowrap',
}

function abbrev(label: string, availableWidth: number) {
  const characters = Array.from(label)
  const limit = Math.max(1, Math.floor(availableWidth / (AXIS_FONT_SIZE * 0.63)))
  return characters.length <= limit ? label : `${characters.slice(0, limit - 1).join('')}…`
}

function seriesPaths(values: (number | null)[], x: (index: number) => number, y: (value: number) => number, baseline: number, interpolation: CartesianChartProps['interpolation']) {
  const paths: { stroke: string; fill: string }[] = []
  let stroke = ''
  let firstX = 0
  let lastX = 0

  function finishPath() {
    if (stroke) paths.push({ stroke, fill: `${stroke} L ${lastX} ${baseline} L ${firstX} ${baseline} Z` })
    stroke = ''
  }

  values.forEach((value, index) => {
    if (value === null) {
      finishPath()
      return
    }
    const nextX = x(index)
    const nextY = y(value)
    if (!stroke) {
      firstX = nextX
      stroke = `M ${nextX} ${nextY}`
    } else if (interpolation === 'step') {
      stroke += ` H ${(lastX + nextX) / 2} V ${nextY} H ${nextX}`
    } else {
      stroke += ` L ${nextX} ${nextY}`
    }
    lastX = nextX
  })
  finishPath()
  return paths
}

export function CartesianChart({
  data, series, title, summary, headerAction, domain, barLayout = 'grouped', interpolation = 'linear', areaFill = 'solid', thresholds = EMPTY_THRESHOLDS, xAxis, yAxis,
  width = '100%', height = 240, showLegend = true, showTooltip = true,
  showTable = false, emptyLabel = 'No data to display.', categoryLabel = xAxis?.label ?? 'Category',
  className, style,
}: CartesianChartProps) {
  const id = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const pointRefs = useRef(new Map<string, HTMLButtonElement>())
  const [measuredWidth, setMeasuredWidth] = useState<number>()
  const [rovingKey, setRovingKey] = useState<string | null>(null)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [pinnedKey, setPinnedKey] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const validThresholds = useMemo(() => thresholds.filter(({ value }) => Number.isFinite(value)), [thresholds])
  const model = useMemo(() => resolveChartData(data, series, domain, validThresholds.map(({ value }) => value), barLayout),
    [data, series, domain, validThresholds, barLayout])
  const formattedRows = useMemo(() => {
    const occurrences = new Map<string, number>()
    return model.rows.map((row, rowIndex) => {
      const occurrence = occurrences.get(row.label) ?? 0
      occurrences.set(row.label, occurrence + 1)
      return {
        key: JSON.stringify([row.label, occurrence]),
        label: xAxis?.formatLabel?.(row.label) ?? row.label,
        values: row.values.map((value, index) => {
          const formatted = formatChartValue(value, model.series[index])
          const segment = model.stacks?.[rowIndex][index]
          return barLayout === 'percent' && segment ? `${formatted} (${formatShare(segment.value)})` : formatted
        }),
      }
    })
  }, [model, barLayout, xAxis?.formatLabel])
  const rowIndexByKey = useMemo(() => new Map(formattedRows.map((row, index) => [row.key, index])), [formattedRows])
  const activeKey = dismissed ? null : hoveredKey ?? focusedKey ?? pinnedKey
  const activeIndex = activeKey === null ? undefined : rowIndexByKey.get(activeKey)
  const activeReadout = activeIndex === undefined ? undefined : formattedRows[activeIndex]
  const tabIndex = (rovingKey && rowIndexByKey.get(rovingKey)) || 0
  const chartWidth = Math.max(1, measuredWidth ?? (typeof width === 'number' && Number.isFinite(width) ? width : 640))
  const chartHeight = Number.isFinite(height) ? Math.max(80, height) : 240

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    setMeasuredWidth(panel.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setMeasuredWidth(entry.contentRect.width))
    observer.observe(panel)
    return () => observer.disconnect()
  }, [model.hasValues])

  useEffect(() => {
    if (hoveredKey && !rowIndexByKey.has(hoveredKey)) setHoveredKey(null)
    if (pinnedKey && !rowIndexByKey.has(pinnedKey)) setPinnedKey(null)
    if (rovingKey && !rowIndexByKey.has(rovingKey)) setRovingKey(null)
    if (!focusedKey) return
    if (!rowIndexByKey.has(focusedKey)) setFocusedKey(null)
    // Moving a focused DOM node during a reorder can return focus to the body.
    const nextKey = rowIndexByKey.has(focusedKey) ? focusedKey : formattedRows[tabIndex]?.key
    if (nextKey && document.activeElement === document.body) pointRefs.current.get(nextKey)?.focus()
  }, [formattedRows, focusedKey, hoveredKey, pinnedKey, rovingKey, rowIndexByKey, tabIndex])

  const tooltipVisible = showTooltip && Boolean(activeReadout)
  useEffect(() => {
    if (!tooltipVisible) return
    function dismiss(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setDismissed(true)
        setPinnedKey(null)
      }
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [tooltipVisible])

  useEffect(() => {
    if (!pinnedKey) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) {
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
        next = Math.max(0, index - 1)
        break
      case 'ArrowRight':
        next = Math.min(model.rows.length - 1, index + 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = model.rows.length - 1
        break
      case 'Escape':
        if (activeReadout) {
          event.preventDefault()
          event.stopPropagation()
          setDismissed(true)
          setPinnedKey(null)
        }
        return
      default: return
    }
    event.preventDefault()
    setHoveredKey(null)
    setPinnedKey(null)
    setDismissed(false)
    pointRefs.current.get(formattedRows[next].key)?.focus()
  }

  const seriesLegend = model.series.map((item, index) => ({
    color: item.color,
    label: item.label,
    shape: item.kind === 'bar' ? 'square' as const : 'line' as const,
    strokeDasharray: LINE_DASHES[index % LINE_DASHES.length],
  }))
  const formatAxis = yAxis?.formatValue ?? (barLayout === 'percent' && model.stacks ? formatShare : formatChartValue)
  const legend = [
    ...seriesLegend,
    ...validThresholds.map(item => ({
      color: item.color ?? THRESHOLD_COLOR,
      label: item.label,
      value: formatAxis(item.value),
      shape: 'dash' as const,
    })),
  ]
  const defaultSummary = `${model.rows.length} ${model.rows.length === 1 ? 'category' : 'categories'} and ${model.series.length} series.`

  const [minimum, maximum] = model.domain
  const requestedTicks = yAxis?.tickCount ?? 5
  const tickCount = Number.isFinite(requestedTicks) ? Math.max(2, Math.min(12, Math.floor(requestedTicks))) : 5
  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const ratio = index / (tickCount - 1)
    const value = minimum * (1 - ratio) + maximum * ratio
    return { ratio, label: formatAxis(value) }
  })
  const hasYLabels = yAxis?.showLabels !== false && chartWidth >= 100
  const labelWidth = Math.max(...ticks.map(tick => Array.from(tick.label).length)) * AXIS_FONT_SIZE * 0.64 + 12
  const left = hasYLabels ? Math.min(labelWidth, chartWidth * 0.4) : Math.min(8, chartWidth * 0.1)
  const right = chartWidth - Math.min(8, chartWidth * 0.1)
  const top = 9
  const bottom = chartHeight - (xAxis?.showLabels === false ? 9 : 23)
  const slotWidth = (right - left) / Math.max(1, model.rows.length)
  const x = (index: number) => left + slotWidth * (index + 0.5)
  const y = (value: number) => bottom - chartRatio(value, model.domain) * (bottom - top)
  const baseline = y(0)
  const barSeries = model.series.filter(item => item.kind === 'bar')
  const barCount = model.stacks ? 1 : Math.max(1, barSeries.length)
  const barWidth = Math.min(model.stacks ? 40 : 24, slotWidth * 0.82 / barCount)
  const labelStride = Math.max(1, Math.ceil(58 / slotWidth))
  // Match the compact Forge Recharts tooltip on narrow chart cards.
  const tooltipWidth = Math.min(176, chartWidth)

  return (
    <figure aria-labelledby={`${id}-title`} aria-describedby={model.hasValues || summary ? `${id}-summary` : undefined} className={className} style={{
      margin: 0, width, maxWidth: '100%', minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)',
      gap: 'var(--spacing-sm)', ...style,
    }}>
      <figcaption style={headerAction ? { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--spacing-md)' } : undefined}>
        <div style={headerAction ? { flex: '1 1 16rem', minWidth: 0 } : undefined}>
          <div id={`${id}-title`}><Text as="div" weight="semibold">{title}</Text></div>
          {(model.hasValues || summary) && <div id={`${id}-summary`}>
            <Text as="div" size="sm" color="secondary">{summary ?? defaultSummary}</Text>
          </div>}
        </div>
        {headerAction}
      </figcaption>
      {showLegend && model.hasValues && <ChartLegend items={legend} />}
      {model.hasValues ? (
        <div ref={panelRef} style={{ position: 'relative', height: chartHeight, minWidth: 0 }}
          onPointerLeave={() => setHoveredKey(null)}>
          <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%"
            preserveAspectRatio="none" style={{ display: 'block' }}>
            {ticks.map(({ ratio, label }) => {
              const position = bottom - ratio * (bottom - top)
              return <g key={ratio}>
                {yAxis?.showGrid !== false && <line x1={left} x2={right} y1={position} y2={position} stroke="var(--border-color)" />}
                {hasYLabels && <text x={left - 6} y={position} textAnchor="end" dominantBaseline="middle"
                  fontSize={AXIS_FONT_SIZE} fill="var(--text-secondary)">{abbrev(label, left - 6)}</text>}
              </g>
            })}
            {minimum <= 0 && maximum >= 0 && <line x1={left} x2={right} y1={baseline} y2={baseline}
              stroke="var(--border-control)" />}
            {tooltipVisible && activeIndex !== undefined && (barSeries.length > 0
              ? <rect data-forge-part="chart-cursor" x={left + slotWidth * activeIndex} y={top} width={slotWidth}
                  height={bottom - top} fill="var(--text-secondary)" fillOpacity={0.12} pointerEvents="none" />
              : <line data-forge-part="chart-cursor" x1={x(activeIndex)} x2={x(activeIndex)} y1={top} y2={bottom}
                  stroke="var(--text-secondary)" strokeOpacity={0.35} strokeWidth={1} vectorEffect="non-scaling-stroke" pointerEvents="none" />)}
            {model.series.filter(item => item.kind === 'area').map(item => {
              const index = model.series.indexOf(item)
              const gradientId = `${id}-area-${index}`
              return <g key={item.key} fill={areaFill === 'gradient' ? `url(#${gradientId})` : item.color} fillOpacity={areaFill === 'gradient' ? undefined : 0.2}>
                {areaFill === 'gradient' && <defs>
                  <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={top} y2={bottom}>
                    <stop offset="0%" stopColor={item.color} stopOpacity={0.55} />
                    <stop offset="100%" stopColor={item.color} stopOpacity={0.06} />
                  </linearGradient>
                </defs>}
                {seriesPaths(model.rows.map(row => row.values[index]), x, y, baseline, interpolation).map(({ fill }, pathIndex) =>
                  <path key={pathIndex} d={fill} />)}
              </g>
            })}
            {barSeries.map((item, position) => {
              const index = model.series.indexOf(item)
              return <g key={item.key} fill={item.color}>
                {model.rows.map((row, rowIndex) => {
                  const value = row.values[index]
                  if (value === null) return null
                  const segment = model.stacks?.[rowIndex][index]
                  const start = segment ? y(segment.start) : baseline
                  const end = y(segment?.end ?? value)
                  const offset = x(rowIndex) + ((model.stacks ? 0 : position) - barCount / 2) * barWidth
                  return value === 0
                    ? <line key={rowIndex} x1={offset} x2={offset + barWidth} y1={baseline} y2={baseline} stroke={item.color} strokeWidth={2} />
                    : <rect key={rowIndex} x={offset} y={Math.min(end, start)} width={barWidth * 0.88} height={Math.abs(end - start)} />
                })}
              </g>
            })}
            {validThresholds.filter(item => item.value >= minimum && item.value <= maximum).map((item, index) =>
              <line key={index} x1={left} x2={right} y1={y(item.value)} y2={y(item.value)}
                stroke={item.color ?? THRESHOLD_COLOR} strokeDasharray="5 3" />)}
            {model.series.map((item, index) => item.kind !== 'bar' && (
              <g key={item.key} stroke={item.color} strokeWidth={2}>
                {seriesPaths(model.rows.map(row => row.values[index]), x, y, baseline, interpolation).map(({ stroke }, pathIndex) =>
                  <path key={pathIndex} d={stroke} fill="none" strokeDasharray={LINE_DASHES[index % LINE_DASHES.length]} />)}
                {model.rows.map((row, rowIndex) => row.values[index] !== null && <circle key={rowIndex} cx={x(rowIndex)}
                  cy={y(row.values[index]!)} r={rowIndex === activeIndex ? 4 : 2} fill={item.color} stroke="none" />)}
              </g>
            ))}
            {xAxis?.showLabels !== false && formattedRows.map((row, index) => index % labelStride === 0 && (
              <text key={index} x={x(index)} y={chartHeight - 6} textAnchor="middle"
                fontSize={AXIS_FONT_SIZE} fill="var(--text-secondary)">
                {abbrev(row.label, 2 * Math.min(x(index), chartWidth - x(index), slotWidth * labelStride / 2) - 4)}
              </text>
            ))}
          </svg>
          {showTooltip && <>
            <span id={`${id}-instructions`} style={visuallyHidden}>Use the Left and Right Arrow keys to browse categories. Home and End move to the first and last categories.</span>
            <div role="group" aria-label={`${title} values`} aria-describedby={`${id}-instructions`}
              dir="ltr" style={{
                position: 'absolute', top, bottom: chartHeight - bottom, left, right: chartWidth - right, display: 'grid',
                gridTemplateColumns: `repeat(${model.rows.length}, minmax(0, 1fr))`,
              }}>
              {formattedRows.map((row, index) => <button key={row.key} type="button" tabIndex={index === tabIndex ? 0 : -1}
                ref={element => {
                  if (element) pointRefs.current.set(row.key, element)
                  else pointRefs.current.delete(row.key)
                }}
                aria-label={`${row.label}. ${row.values.map((value, seriesIndex) => `${model.series[seriesIndex].label}: ${value}`).join('. ')}`}
                aria-pressed={pinnedKey === row.key}
                onFocus={() => {
                  setFocusedKey(row.key)
                  setRovingKey(row.key)
                  setHoveredKey(null)
                  setDismissed(false)
                }}
                onBlur={() => setFocusedKey(null)}
                onPointerMove={event => {
                  if (event.pointerType !== 'touch') {
                    setHoveredKey(row.key)
                    setDismissed(false)
                  }
                }}
                onClick={() => {
                  setDismissed(pinnedKey === row.key)
                  setPinnedKey(pinnedKey === row.key ? null : row.key)
                }}
                onKeyDown={event => onPointKeyDown(event, index)}
                style={{ border: 0, background: 'transparent', padding: 0, minWidth: 0, cursor: 'pointer',
                  outlineColor: 'var(--focus-ring)', outlineOffset: -2 }} />)}
            </div>
            {activeReadout && activeIndex !== undefined && <div role="tooltip" style={{
              position: 'absolute', top: 8, zIndex: 1,
              left: Math.min(Math.max(x(activeIndex) - tooltipWidth / 2, 0), chartWidth - tooltipWidth),
              boxSizing: 'border-box', width: tooltipWidth, maxWidth: '100%', maxHeight: chartHeight - 12,
              overflow: 'auto', overflowWrap: 'anywhere', padding: '0.5rem 0.625rem',
              background: 'var(--bg-dropdown)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-popover)', color: 'var(--text-primary)',
            }}>
              <Text as="div" weight="semibold" size="sm">{activeReadout.label}</Text>
              <ChartLegend layout="column" items={seriesLegend.map((item, index) => ({
                ...item, value: activeReadout.values[index],
              }))} />
            </div>}
          </>}
        </div>
      ) : <Text as="div" color="secondary" size="sm">{emptyLabel}</Text>}
      {model.hasValues && (xAxis?.label || yAxis?.label) &&
        <Text as="div" color="secondary" size="xs">{[xAxis?.label, yAxis?.label].filter(Boolean).join(' · ')}</Text>}
      {showTable && formattedRows.length > 0 && model.series.length > 0 && <details>
        <summary style={{ cursor: 'pointer', color: 'var(--text-primary)' }}>View data table</summary>
        <Table compact aria-label={`${title} data`} headers={[categoryLabel, ...model.series.map(item => item.label)]}
          rows={formattedRows.map(row => [row.label, ...row.values])} />
      </details>}
    </figure>
  )
}
