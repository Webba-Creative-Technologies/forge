import { useMemo } from 'react'
import { categoryKey, RadialChartFrame } from './RadialChartFrame'
import { chartColor, chartDomain, chartRatio, finiteChartValue, formatChartValue, type ChartDomain } from './chartData'
import type { PieChartDatum, PieChartProps } from './PieChart'

export type RadialBarChartDatum = PieChartDatum

export interface RadialBarChartProps extends Omit<PieChartProps, 'variant' | 'data' | 'centerContent' | 'legendPlacement' | 'animated'> {
  data: readonly RadialBarChartDatum[]
  domain?: ChartDomain
  /** Angle measured clockwise from the top of the chart. */
  startAngle?: number
  /** Clockwise span from 1 to 360 degrees. */
  sweepAngle?: number
  showTracks?: boolean
}

const center = 50
const radius = 46

function at(distance: number, degrees: number) {
  const angle = (degrees - 90) * Math.PI / 180
  return [center + Math.cos(angle) * distance, center + Math.sin(angle) * distance]
}

function radialBarPath(distance: number, start: number, end: number) {
  const span = Math.abs(end - start)
  const direction = end >= start ? 1 : 0
  const command = `A ${distance} ${distance} 0 ${span > 180 ? 1 : 0} ${direction}`
  const first = `M ${at(distance, start).join(' ')}`
  // A complete turn needs two SVG arcs because both endpoints coincide.
  if (span >= 360) {
    const half = `A ${distance} ${distance} 0 0 ${direction}`
    return `${first} ${half} ${at(distance, (start + end) / 2).join(' ')} ${half} ${at(distance, start).join(' ')}`
  }
  return `${first} ${command} ${at(distance, end).join(' ')}`
}

export function RadialBarChart({
  data,
  domain,
  startAngle = -135,
  sweepAngle = 270,
  showTracks = true,
  innerRadiusRatio = 0.3,
  categoryLabel = 'Category',
  valueLabel = 'Value',
  unit,
  formatValue,
  emptyLabel = 'No data to display.',
  ...presentation
}: RadialBarChartProps) {
  const rows = useMemo(() => {
    const occurrences = new Map<string, number>()
    return data.map((item, index) => {
      const value = finiteChartValue(item.value)
      const color = item.color ?? chartColor(index)
      const formatted = formatChartValue(value, { unit, formatValue })
      return {
        key: categoryKey(item.label, occurrences), label: item.label, color, value,
        description: `${item.label}. ${formatted}.`,
        readout: [{ color, label: valueLabel, value: formatted }],
        cells: [formatted], legendValue: formatted,
      }
    })
  }, [data, formatValue, unit, valueLabel])
  const range = chartDomain(rows.map(row => row.value), true, domain)
  const start = Number.isFinite(startAngle) ? startAngle % 360 : -135
  const sweep = Number.isFinite(sweepAngle) ? Math.min(360, Math.max(1, sweepAngle)) : 270
  const hole = Number.isFinite(innerRadiusRatio) ? Math.min(0.95, Math.max(0, innerRadiusRatio)) : 0.3
  const trackWidth = (radius - radius * hole) / Math.max(1, rows.length)
  const angleAt = (value: number) => start + chartRatio(value, range) * sweep
  const baseline = angleAt(0)

  return (
    <RadialChartFrame {...presentation} emptyLabel={emptyLabel} rows={rows}
      hasMarks={rows.some(row => row.value !== null)} tableHeaders={[categoryLabel, valueLabel]}
      renderPlot={(activeKey, markHandlers) => (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" width="100%"
          style={{ display: 'block', aspectRatio: '1 / 1' }}>
          {rows.map((row, index) => {
            const distance = radius - trackWidth * (index + 0.5)
            const width = trackWidth * 0.72
            const end = row.value === null ? baseline : angleAt(row.value)
            const [zeroX, zeroY] = at(distance, baseline)
            const active = activeKey === row.key
            return (
              <g key={row.key} fill="none" strokeWidth={width} {...markHandlers(row.key)}
                style={{ cursor: presentation.showTooltip === false ? undefined : 'pointer' }}>
                {showTracks && <path d={radialBarPath(distance, start, start + sweep)} stroke="var(--bg-tertiary)" />}
                {row.value !== null && (end === baseline
                  ? <circle cx={zeroX} cy={zeroY} r={width / 2} fill={row.color}
                    stroke={active ? 'var(--focus-ring)' : undefined} strokeWidth={1} />
                  : <>
                    {active && <path d={radialBarPath(distance, baseline, end)} stroke="var(--focus-ring)" strokeWidth={width + 1.5} />}
                    <path d={radialBarPath(distance, baseline, end)} stroke={row.color} />
                  </>)}
              </g>
            )
          })}
        </svg>
      )} />
  )
}
