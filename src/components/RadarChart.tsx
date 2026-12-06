import { useMemo } from 'react'
import { categoryKey, RadialChartFrame, type RadialChartPresentation } from './RadialChartFrame'
import {
  chartDomain, chartRatio, formatChartValue, resolveChartData,
  type ChartDatum, type ChartDomain, type ChartSeries,
} from './chartData'

export interface RadarChartProps extends RadialChartPresentation {
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  domain?: ChartDomain
  tickCount?: number
  showGrid?: boolean
  showLabels?: boolean
  categoryLabel?: string
}

const center = 50
const dashPatterns = [undefined, '3 2', '1 2', '4 1 1 1']

function position(distance: number, index: number, count: number) {
  const angle = Math.PI * 2 * index / count - Math.PI / 2
  return [center + Math.cos(angle) * distance, center + Math.sin(angle) * distance]
}

function route(points: (number[] | null)[]) {
  if (points.length > 2 && points.every(point => point !== null)) {
    return { path: `M ${points.map(point => point!.join(' ')).join(' L ')} Z`, closed: true }
  }

  // Draw only edges whose endpoints exist, including the last-to-first edge.
  const edges = points.flatMap((point, index) => {
    const next = points[(index + 1) % points.length]
    if (!point || !next || points.length < 2 || (index === 1 && points.length === 2)) return []
    return [`M ${point.join(' ')} L ${next.join(' ')}`]
  })
  return { path: edges.join(' '), closed: false }
}

function shortenLabel(label: string, available: number) {
  const letters = Array.from(label)
  const limit = Math.max(1, Math.floor(available / 2.3))
  return letters.length > limit ? `${letters.slice(0, limit - 1).join('')}…` : label
}

export function RadarChart({
  data,
  series,
  domain,
  tickCount = 4,
  showGrid = true,
  showLabels = true,
  categoryLabel = 'Category',
  size = 280,
  emptyLabel = 'No data to display.',
  ...presentation
}: RadarChartProps) {
  const { model, rows, legend, range } = useMemo(() => {
    const model = resolveChartData(data, series)
    const range = chartDomain(model.rows.flatMap(row => row.values), true, domain)
    const occurrences = new Map<string, number>()
    const legend = model.series.map((item, index) => ({
      label: item.label, color: item.color, shape: 'line' as const, strokeDasharray: dashPatterns[index % dashPatterns.length],
    }))
    const rows = model.rows.map(row => {
      const cells = row.values.map((value, index) => formatChartValue(value, model.series[index]))
      return {
        key: categoryKey(row.label, occurrences), label: row.label, cells, color: 'var(--chart-primary)',
        description: `${row.label}. ${cells.map((cell, index) => `${model.series[index].label}: ${cell}`).join('. ')}`,
        readout: legend.map((item, index) => ({ ...item, value: cells[index] })),
      }
    })
    return { model, rows, legend, range }
  }, [data, series, domain])
  const ticks = Number.isFinite(tickCount) ? Math.max(2, Math.min(10, Math.floor(tickCount))) : 4
  const count = rows.length
  const radius = showLabels ? 35 : 44

  return (
    <RadialChartFrame {...presentation} size={size} rows={rows} emptyLabel={emptyLabel} hasMarks={model.hasValues}
      tableHeaders={[categoryLabel, ...model.series.map(item => item.label)]} seriesLegend={legend}
      renderPlot={(activeKey, markHandlers) => (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" width="100%"
          style={{ display: 'block', aspectRatio: '1 / 1' }}>
          {showGrid && Array.from({ length: ticks }, (_, tick) => {
            const distance = (tick + 1) * radius / ticks
            return count > 2
              ? <polygon key={tick} points={rows.map((_, index) => position(distance, index, count).join(',')).join(' ')}
                fill="none" stroke="var(--border-color)" strokeWidth={0.5} />
              : <circle key={tick} cx={center} cy={center} r={distance} fill="none"
                stroke="var(--border-color)" strokeWidth={0.5} />
          })}
          {rows.map((row, index) => {
            const [x, y] = position(radius, index, count)
            const [labelX, labelY] = position(radius + 4, index, count)
            const active = row.key === activeKey
            const anchor = labelX > 55 ? 'start' : labelX < 45 ? 'end' : 'middle'
            const labelBaseline = labelY < 20 ? 'alphabetic' : labelY > 80 ? 'hanging' : 'middle'
            const available = anchor === 'start' ? 99 - labelX : anchor === 'end' ? labelX - 1 : 60
            return (
              <g key={row.key}>
                {(showGrid || active) && <line x1={center} y1={center} x2={x} y2={y}
                  stroke={active ? 'var(--focus-ring)' : 'var(--border-color)'} strokeWidth={active ? 1 : 0.5} />}
                {showLabels && <text x={labelX} y={labelY} textAnchor={anchor} dominantBaseline={labelBaseline}
                  fontSize={3.6} fill="var(--text-secondary)">{shortenLabel(row.label, available)}</text>}
              </g>
            )
          })}
          {model.series.map((item, index) => {
            const points = model.rows.map((row, rowIndex) => {
              const value = row.values[index]
              return value === null ? null : position(radius * chartRatio(value, range), rowIndex, count)
            })
            const { path, closed } = route(points)
            return (
              <g key={item.key}>
                {path && <path d={path} fill={closed ? item.color : 'none'} fillOpacity={0.12} stroke={item.color}
                  strokeWidth={0.9} strokeDasharray={legend[index].strokeDasharray} />}
                {points.map((point, rowIndex) => point && <circle key={rows[rowIndex].key} cx={point[0]} cy={point[1]}
                  r={rows[rowIndex].key === activeKey ? 2 : 1.2} fill={item.color} />)}
              </g>
            )
          })}
          {presentation.showTooltip !== false && rows.map((row, index) => {
            if (count === 1) {
              return <circle key={row.key} cx={center} cy={center} r={radius} fill="transparent"
                style={{ cursor: 'pointer' }} {...markHandlers(row.key)} />
            }
            const start = position(radius, index - 0.5, count)
            const end = position(radius, index + 0.5, count)
            return <path key={row.key} d={`M ${center} ${center} L ${start.join(' ')} A ${radius} ${radius} 0 0 1 ${end.join(' ')} Z`}
              fill="transparent" style={{ cursor: 'pointer' }} {...markHandlers(row.key)} />
          })}
        </svg>
      )} />
  )
}
