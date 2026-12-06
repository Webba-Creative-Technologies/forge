import { useMemo } from 'react'
import { CartesianChart, type CartesianChartProps } from './CartesianChart'
import type { ChartSeries } from './chartData'

export interface AreaChartProps extends Omit<CartesianChartProps, 'series'> {
  series: readonly Omit<ChartSeries, 'kind'>[]
}

export function AreaChart({ series, ...props }: AreaChartProps) {
  const areas = useMemo(() => series.map((item): ChartSeries => ({ ...item, kind: 'area' })), [series])
  return <CartesianChart {...props} series={areas} />
}

export interface ComposedChartProps extends Omit<CartesianChartProps, 'series'> {
  series: readonly (ChartSeries & Required<Pick<ChartSeries, 'kind'>>)[]
}

export function ComposedChart(props: ComposedChartProps) {
  return <CartesianChart {...props} />
}
