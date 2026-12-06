'use client'

import { KpiCard } from 'wss3-forge'

export interface KpiTrendProps {
  title: string
  value: number
  previous?: number
  history?: readonly number[]
  comparisonLabel?: string
  formatValue?: (value: number) => string
}

const numberFormat = new Intl.NumberFormat('en')
const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' })

export function KpiTrend({ title, value, previous, history, comparisonLabel = 'vs. previous period',
  formatValue = numberFormat.format }: KpiTrendProps) {
  const available = Number.isFinite(value)
  const change = available && previous !== undefined && Number.isFinite(previous) ? value - previous : undefined
  const delta = change === undefined || !Number.isFinite(change) ? undefined : {
    tone: change > 0 ? 'up' as const : change < 0 ? 'down' as const : 'flat' as const,
    text: (previous ? percentFormat.format(change / Math.abs(previous)) : (change > 0 ? '+' : '') + formatValue(change)) +
      ' ' + comparisonLabel,
  }
  return <KpiCard label={title} value={available ? formatValue(value) : 'No data'} delta={delta}
    sparkline={history ? [...history] : undefined} hoverable={false} />
}
