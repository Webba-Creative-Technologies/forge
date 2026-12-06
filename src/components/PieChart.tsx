import { useMemo, type ReactNode } from 'react'
import { categoryKey, RadialChartFrame, type RadialChartPresentation } from './RadialChartFrame'
import { chartColor, finiteChartValue, formatChartValue } from './chartData'

export interface PieChartDatum {
  label: string
  value: number | null | undefined
  color?: string
}

export interface PieChartProps extends RadialChartPresentation {
  data: readonly PieChartDatum[]
  variant?: 'pie' | 'donut'
  /** Donut hole as a fraction of the outside radius. */
  innerRadiusRatio?: number
  /** Content centered inside the donut hole. */
  centerContent?: ReactNode
  /** Place the legend below the chart or beside it when space permits. */
  legendPlacement?: 'below' | 'beside'
  /** Animate the entrance unless reduced motion is requested. */
  animated?: boolean
  categoryLabel?: string
  valueLabel?: string
  unit?: string
  formatValue?: (value: number) => string
}

const center = 50
const radius = 46
const turn = Math.PI * 2
const formatShare = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

function pointAt(distance: number, fraction: number) {
  const angle = turn * fraction - Math.PI / 2
  return `${center + Math.cos(angle) * distance} ${center + Math.sin(angle) * distance}`
}

function sectorPath(start: number, end: number, innerRadius: number) {
  const whole = end - start >= 1
  const large = end - start > 0.5 ? 1 : 0
  function arc(distance: number, reverse: boolean) {
    const origin = reverse ? end : start
    const destination = reverse ? start : end
    const sweep = reverse ? 0 : 1
    const command = `A ${distance} ${distance} 0 ${large} ${sweep}`
    // An SVG arc from a point back to itself is empty. Draw both halves for a full turn.
    if (whole) {
      const half = `A ${distance} ${distance} 0 0 ${sweep}`
      return `${half} ${pointAt(distance, (start + end) / 2)} ${half} ${pointAt(distance, origin)}`
    }
    return `${command} ${pointAt(distance, destination)}`
  }
  const outer = `M ${pointAt(radius, start)} ${arc(radius, false)}`
  if (!innerRadius) return whole ? `${outer} Z` : `${outer} L ${center} ${center} Z`
  return whole
    ? `${outer} Z M ${pointAt(innerRadius, end)} ${arc(innerRadius, true)} Z`
    : `${outer} L ${pointAt(innerRadius, end)} ${arc(innerRadius, true)} Z`
}

function prepareSlices(
  data: readonly PieChartDatum[],
  formatValue: PieChartProps['formatValue'],
  unit: PieChartProps['unit'],
) {
  const occurrences = new Map<string, number>()
  const rows = data.map((item, index) => {
    const candidate = finiteChartValue(item.value)
    const value = candidate === null || candidate < 0 ? null : candidate === 0 ? 0 : candidate
    return {
      key: categoryKey(item.label, occurrences),
      label: item.label,
      color: item.color || chartColor(index),
      value,
      formatted: formatChartValue(value, { unit, formatValue }),
    }
  })
  // Scale before summing so all finite positive inputs contribute without overflowing.
  const max = rows.reduce((largest, row) => Math.max(largest, row.value ?? 0), 0)
  const total = max ? rows.reduce((sum, row) => sum + (row.value ?? 0) / max, 0) : 0
  let start = 0
  return {
    hasSlices: total > 0,
    slices: rows.map(row => {
      const fraction = total ? ((row.value ?? 0) / max) / total : 0
      const angle = { start, end: start + fraction }
      start = angle.end
      const share = row.value === null ? formatChartValue(null) : formatShare.format(fraction)
      return { ...row, ...angle, share }
    }),
  }
}

export function PieChart({
  data,
  variant = 'pie',
  innerRadiusRatio = 0.62,
  centerContent,
  legendPlacement = 'below',
  animated = false,
  categoryLabel = 'Category',
  valueLabel = 'Value',
  unit,
  formatValue,
  emptyLabel = 'No positive values to display.',
  ...presentation
}: PieChartProps) {
  const { hasSlices, slices } = useMemo(
    () => prepareSlices(data, formatValue, unit), [data, formatValue, unit],
  )
  const ringRatio = Number.isFinite(innerRadiusRatio) ? Math.min(0.95, Math.max(0, innerRadiusRatio)) : 0.62
  const innerRadius = variant === 'donut' ? radius * ringRatio : 0

  return (
    <RadialChartFrame {...presentation} emptyLabel={emptyLabel} hasMarks={hasSlices}
      legendPlacement={legendPlacement} showCaption
      renderCenter={variant === 'donut' ? () => centerContent : undefined}
      rows={slices.map(slice => ({
        ...slice,
        description: slice.value === null ? `${slice.label}. ${slice.formatted}.` : `${slice.label}. ${slice.formatted}. ${slice.share} share.`,
        readout: [{ color: slice.color, label: valueLabel, value: slice.formatted },
          ...(slice.value === null ? [] : [{ color: slice.color, label: 'Share', value: slice.share }])],
        legendValue: slice.share,
        cells: [slice.formatted, slice.share],
      }))}
      tableHeaders={[categoryLabel, valueLabel, 'Share']}
      renderPlot={(activeKey, markHandlers) => (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" width="100%"
          className={animated ? 'animate-fadeIn' : undefined}
          style={{ display: 'block', aspectRatio: '1 / 1' }}>
          {slices.map(slice => slice.end > slice.start && (
            <path key={slice.key} d={sectorPath(slice.start, slice.end, innerRadius)}
              fill={slice.color} fillRule="evenodd"
              stroke={activeKey === slice.key ? 'var(--focus-ring)' : 'var(--bg-primary)'}
              strokeWidth={activeKey === slice.key ? 2.5 : 0.7}
              style={{ cursor: presentation.showTooltip === false ? undefined : 'pointer' }}
              {...markHandlers(slice.key)} />
          ))}
        </svg>
      )} />
  )
}
