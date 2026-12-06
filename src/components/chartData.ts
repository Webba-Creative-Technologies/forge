export interface ChartDatum {
  label: string
  values: Readonly<Record<string, number | null | undefined>>
}

export interface ChartSeries {
  key: string
  label?: string
  kind?: 'bar' | 'line' | 'area'
  color?: string
  unit?: string
  formatValue?: (value: number) => string
}

export type ChartDomain = readonly [min: number, max: number]
export type ChartBarLayout = 'grouped' | 'stacked' | 'percent'

interface BarSegment {
  start: number
  end: number
  value: number
}

const chartColors = [
  'var(--chart-primary)',
  'var(--info-text)',
  'var(--success-text)',
  'var(--warning-text)',
  'var(--error-text)',
  'var(--text-secondary)',
]

export function chartColor(index: number): string {
  return chartColors[index % chartColors.length]
}

export function finiteChartValue(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function chartRatio(value: number, [min, max]: ChartDomain): number {
  if (value <= min) return 0
  if (value >= max) return 1
  const range = max - min
  // Halve signed extremes before subtracting to keep the range finite.
  return Number.isFinite(range) ? (value - min) / range : (value / 2 - min / 2) / (max / 2 - min / 2)
}

export function chartDomain(
  values: Iterable<number | null | undefined>,
  includeZero = false,
  requestedDomain?: ChartDomain,
): ChartDomain {
  if (requestedDomain && requestedDomain.every(Number.isFinite) && requestedDomain[0] < requestedDomain[1]) {
    return requestedDomain
  }

  let min = includeZero ? 0 : Infinity
  let max = includeZero ? 0 : -Infinity
  for (const candidate of values) {
    const value = finiteChartValue(candidate)
    if (value === null) continue
    min = Math.min(min, value)
    max = Math.max(max, value)
  }
  if (min === Infinity) return [0, 1]
  if (min === max) {
    if (includeZero) return [0, 1]
    const padding = Math.max(1, Math.abs(min) * 0.05)
    return [Math.max(-Number.MAX_VALUE, min - padding), Math.min(Number.MAX_VALUE, max + padding)]
  }
  return [min, max]
}

export function resolveChartData(
  data: readonly ChartDatum[],
  series: readonly ChartSeries[],
  requestedDomain?: ChartDomain,
  thresholds: readonly number[] = [],
  barLayout: ChartBarLayout = 'grouped',
) {
  const keys = new Set<string>()
  const resolvedSeries = series.flatMap(item => {
    if (keys.has(item.key)) return []
    keys.add(item.key)
    return [{
      ...item,
      label: item.label ?? item.key,
      kind: item.kind ?? 'line' as const,
      color: item.color ?? chartColor(keys.size - 1),
    }]
  })
  const rows = data.map(row => ({
    label: row.label,
    values: resolvedSeries.map(item => finiteChartValue(row.values[item.key])),
  }))
  const hasValues = rows.some(row => row.values.some(value => value !== null))
  const barIndexes = resolvedSeries.flatMap((item, index) => item.kind === 'bar' ? [index] : [])
  const stacks = barLayout !== 'grouped' && barIndexes.length
    ? rows.map(row => stackBars(row.values, barIndexes, barLayout === 'percent'))
    : undefined
  function* domainValues() {
    let hasNonzeroBar = false
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const values = rows[rowIndex].values
      for (let index = 0; index < values.length; index++) {
        if (stacks && resolvedSeries[index].kind === 'bar') {
          const segment = stacks[rowIndex][index]
          if (segment) {
            yield segment.start
            yield segment.end
            if (barLayout === 'percent' && segment.value !== 0) {
              hasNonzeroBar = true
              yield Math.sign(segment.value) * 100
            }
          }
        } else {
          yield values[index]
        }
      }
    }
    if (barLayout === 'percent' && stacks && !hasNonzeroBar) yield 100
    yield* thresholds
  }
  const domain = chartDomain(
    domainValues(),
    resolvedSeries.some(item => item.kind === 'bar' || item.kind === 'area'),
    requestedDomain,
  )
  return { rows, series: resolvedSeries, domain, hasValues, stacks }
}

function stackBars(values: (number | null)[], barIndexes: number[], percent: boolean) {
  const segments: (BarSegment | undefined)[] = []
  let positive = 0
  let negative = 0
  let positiveTotal = 0
  let negativeTotal = 0
  const scale = barIndexes.reduce((max, index) => Math.max(max, Math.abs(values[index] ?? 0)), Number.MIN_VALUE)
  if (percent) {
    for (const index of barIndexes) {
      const value = (values[index] ?? 0) / scale
      positiveTotal += Math.max(0, value)
      negativeTotal -= Math.min(0, value)
    }
  }
  for (const index of barIndexes) {
    const value = values[index]
    if (value === null) continue
    const total = value < 0 ? negativeTotal : positiveTotal
    const part = percent ? (total ? (value / scale / total) * 100 : 0) : value
    const start = value < 0 ? negative : positive
    const extent = percent ? 100 : Number.MAX_VALUE
    const end = Math.min(extent, Math.max(-extent, start + part))
    if (value < 0) negative = end
    else positive = end
    segments[index] = { start, end, value: part }
  }
  return segments
}

const defaultValueFormatter = new Intl.NumberFormat('en', { maximumSignificantDigits: 8 })

export function formatChartValue(value: number | null, series?: Pick<ChartSeries, 'unit' | 'formatValue'>): string {
  if (value === null) return 'No data'
  if (series?.formatValue) return series.formatValue(value)
  const formatted = defaultValueFormatter.format(value)
  return series?.unit ? `${formatted} ${series.unit}` : formatted
}

export function adaptChartData(
  labels: readonly string[],
  series: readonly { key: string; data: readonly (number | null | undefined)[] }[],
): ChartDatum[] {
  const length = series.reduce((length, item) => Math.max(length, item.data.length), labels.length)
  return Array.from({ length }, (_, index) => ({
    label: labels[index] ?? String(index + 1),
    values: Object.fromEntries(series.map(item => [item.key, finiteChartValue(item.data[index])])),
  }))
}
