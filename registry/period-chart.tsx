'use client'

import { Card, CartesianChart, Pills, type ChartDatum, type ChartSeries } from 'wss3-forge'

export interface ChartPeriod {
  id: string
  label: string
  data: readonly ChartDatum[]
  summary?: string
}

export interface PeriodChartProps {
  title: string
  periods: readonly ChartPeriod[]
  value: string
  onValueChange: (id: string) => void
  series: readonly ChartSeries[]
  /** Offer a disclosure with the source values. @default false */
  showTable?: boolean
}

export function PeriodChart({ title, periods, value, onValueChange, series, showTable = false }: PeriodChartProps) {
  const selected = periods.find(period => period.id === value) ?? periods[0]
  return <Card padding="md">
    <CartesianChart title={title} summary={selected?.summary} data={selected?.data ?? []} series={series} showTable={showTable}
      headerAction={periods.length > 1 && <Pills mode="track" size="sm" aria-label="Reporting period"
        options={periods.map(({ id, label }) => ({ id, label }))}
        value={selected?.id} onValueChange={onValueChange} />} />
  </Card>
}
