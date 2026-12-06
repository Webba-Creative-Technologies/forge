import { createContext, forwardRef, useContext, useId, type ComponentProps, type ComponentType, type HTMLAttributes, type ReactNode } from 'react'
import { Legend, ResponsiveContainer, Symbols, Tooltip, type DefaultTooltipContentProps, type DefaultLegendContentProps, type TooltipValueType } from 'recharts'
import { chartDomProps, isChartDomEvent } from './chartContentProps'
import { useForge } from './ForgeProvider'
import '../styles/recharts.css'

export type ChartConfig = Record<string, { label?: ReactNode; icon?: ComponentType } & (
  { color?: string; theme?: never } | { color?: never; theme: Record<'light' | 'dark', string> }
)>

const ConfigContext = createContext<ChartConfig>({})

function seriesConfig(config: ChartConfig, entry: { payload?: unknown }, key: string) {
  const data = entry.payload
  const direct = (entry as Record<string, unknown>)[key]
  const series = typeof direct === 'string' ? direct : data && typeof data === 'object' ? (data as Record<string, unknown>)[key] : undefined
  return config[typeof series === 'string' && Object.prototype.hasOwnProperty.call(config, series) ? series : key]
}

export function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const { isDark } = useForge()
  // Scope series tokens to this chart, including during server rendering.
  const identifier = (value: string) => value.replace(/[^a-zA-Z0-9_-]/gu, char => '\\' + char.codePointAt(0)!.toString(16) + ' ')
  const properties = Object.entries(config).flatMap(([key, series]) => {
    const color = series.theme?.[isDark ? 'dark' : 'light'] ?? series.color
    return color && !/[;{}<>\\]/.test(color) ? [`--color-${identifier(key)}:${color}`] : []
  })
  return properties.length ? <style>{`[data-chart="${identifier(id)}"]{${properties.join(';')}}`}</style> : null
}

export interface ChartContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  config: ChartConfig
  children: ComponentProps<typeof ResponsiveContainer>['children']
  initialDimension?: { width: number; height: number }
}

export const ChartContainer = forwardRef<HTMLDivElement, ChartContainerProps>(function ChartContainer(
  { config, children, id, initialDimension = { width: 320, height: 200 }, ...props }, ref
) {
  const uniqueId = useId()
  const chartId = 'chart-' + (id ?? uniqueId.replace(/:/g, ''))
  return <ConfigContext.Provider value={config}><div {...props} id={id} data-chart={chartId} data-forge-part="chart-container" ref={ref}>
    <ChartStyle id={chartId} config={config} />
    <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={initialDimension}>{children}</ResponsiveContainer>
  </div></ConfigContext.Provider>
})

export const ChartTooltip = Tooltip
export const ChartLegend = Legend

type ContentDomProps = Omit<HTMLAttributes<HTMLDivElement>, 'dangerouslySetInnerHTML'>
type TooltipFields = DefaultTooltipContentProps<TooltipValueType, string | number>
type TooltipEngineProps = ComponentProps<typeof Tooltip>
export interface ChartTooltipContentProps extends TooltipFields,
  Omit<TooltipEngineProps, keyof TooltipFields>, Omit<ContentDomProps, keyof TooltipFields | keyof TooltipEngineProps> {
  active?: boolean
  indicator?: 'dot' | 'line' | 'dashed'
  /** Replaces generated rows with caller-supplied trusted HTML on the active tooltip. */
  dangerouslySetInnerHTML?: HTMLAttributes<HTMLDivElement>['dangerouslySetInnerHTML']
  hideLabel?: boolean
  hideIndicator?: boolean
  nameKey?: string
  labelKey?: string
  color?: string
}

export const ChartTooltipContent = forwardRef<HTMLDivElement, ChartTooltipContentProps>(function ChartTooltipContent({ active, payload, label, labelFormatter, labelClassName, formatter, nameKey, labelKey,
  hideLabel, hideIndicator, indicator = 'dot', color, contentStyle, itemStyle, labelStyle, style, separator,
  itemSorter, payloadUniqBy, filterNull = true, includeHidden = false, wrapperClassName,
  accessibilityLayer, className, children, dangerouslySetInnerHTML, ...dom }, ref) {
  const config = useContext(ConfigContext)
  if (!active || !payload?.length) return null
  const seen = new Set<unknown>()
  const rows = payload.filter(item => {
    if (item.type === 'none' || (item.hide && !includeHidden) || (filterNull && item.value == null)) return false
    if (!payloadUniqBy) return true
    const key = typeof payloadUniqBy === 'function' ? payloadUniqBy(item) : item.dataKey
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  if (itemSorter) {
    const sortKey = (item: typeof rows[number]) => typeof itemSorter === 'function' ? itemSorter(item) : item[itemSorter]
    rows.sort((a, b) => {
      const left = sortKey(a)
      const right = sortKey(b)
      if (typeof left === 'number' && typeof right === 'number') return left - right
      return String(left ?? '').localeCompare(String(right ?? ''), undefined, { numeric: true })
    })
  }
  if (!rows.length) return null
  const surface: HTMLAttributes<HTMLDivElement> = {
    role: accessibilityLayer ? 'status' : undefined,
    'aria-live': accessibilityLayer ? 'assertive' : undefined,
    ...chartDomProps(dom),
    className: [wrapperClassName, className].filter(Boolean).join(' ') || undefined,
    style: { ...contentStyle, ...style },
  }
  if (dangerouslySetInnerHTML) {
    return <div {...surface} data-forge-part="chart-tooltip" ref={ref} dangerouslySetInnerHTML={dangerouslySetInnerHTML}>{children}</div>
  }
  const first = rows[0]
  const configuredTitle = labelKey ? seriesConfig(config, first, labelKey)?.label : typeof label === 'string' ? config[label]?.label : undefined
  const title = labelFormatter ? labelFormatter(configuredTitle ?? label, payload) : configuredTitle ?? label
  return <div {...surface} ref={ref} data-forge-part="chart-tooltip">
    {!hideLabel && title != null && <strong className={labelClassName} style={labelStyle}>{title}</strong>}
    {rows.map((item, index) => {
      const key = String(nameKey ?? item.dataKey ?? item.name ?? index)
      const entry = seriesConfig(config, item, key)
      const Icon = entry?.icon
      const format = item.formatter ?? formatter
      if (format) {
        const formatted = format(item.value, item.name, item, index, payload)
        return <div key={index} style={itemStyle}>{Array.isArray(formatted) ? <>{formatted[1]} {formatted[0]}</> : formatted}</div>
      }
      return <div key={index} style={itemStyle} data-forge-part="chart-tooltip-row">
        {!hideIndicator && (Icon ? <Icon /> : <span aria-hidden="true" data-indicator={indicator} style={{ color: color ?? item.color ?? item.fill }} />)}
        <span>{entry?.label ?? item.name ?? key}{separator}</span><strong>{Array.isArray(item.value) ? item.value.join(' – ') : item.value?.toLocaleString()}{item.unit}</strong>
      </div>
    })}{children}
  </div>
})

export interface ChartLegendContentProps extends DefaultLegendContentProps, Omit<ContentDomProps, keyof DefaultLegendContentProps> {
  hideIcon?: boolean
  nameKey?: string
  /** Container-level listeners. Direct Recharts callbacks receive the legend item, index and event. */
  containerProps?: ContentDomProps
}

function LegendSymbol({ type, size = 10, color }: {
  type: DefaultLegendContentProps['iconType']; size?: number; color?: string
}) {
  if (type === 'none') return null
  if (!type) return <i aria-hidden="true" style={{ width: size, height: size, backgroundColor: color }} />
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
    {type === 'line' || type === 'plainline' ? <path d="M1 10H19" stroke={color} strokeWidth={2} /> :
      type === 'rect' ? <rect x={1} y={4} width={18} height={12} fill={color} /> :
      <Symbols type={type} cx={10} cy={10} size={16} sizeType="diameter" fill={color} />}
  </svg>
}

export const ChartLegendContent = forwardRef<HTMLDivElement, ChartLegendContentProps>(function ChartLegendContent({
  payload, hideIcon, nameKey, verticalAlign = 'bottom', align, layout, formatter, iconType, iconSize, inactiveColor,
  labelStyle, style, containerProps, children, ...dom
}, ref) {
  const config = useContext(ConfigContext)
  if (!payload?.length) return null
  const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center'
  const listeners = Object.entries(dom).filter(([name, listener]) => isChartDomEvent(name) && typeof listener === 'function')
  return <div {...chartDomProps(dom, false)} {...chartDomProps(containerProps ?? {})} ref={ref} style={{
    flexDirection: layout === 'vertical' ? 'column' : undefined,
    justifyContent: layout === 'vertical' ? undefined : justify,
    alignItems: layout === 'vertical' ? justify : undefined,
    ...style, ...containerProps?.style,
  }} data-forge-part="chart-legend" data-align={verticalAlign}>
    {payload.map((item, index) => {
      if (item.type === 'none') return null
      const key = String(nameKey ?? item.dataKey ?? item.value ?? index)
      const series = seriesConfig(config, item, key)
      const Icon = series?.icon
      const format = item.formatter ?? formatter
      const label = series?.label ?? item.value ?? key
      const color = item.inactive ? inactiveColor ?? item.color : item.color
      const events = Object.fromEntries(listeners.map(([name, listener]) =>
        [name, (event: React.SyntheticEvent) => listener(item, index, event)]))
      return <span key={index} {...events} style={{ ...labelStyle, ...(item.inactive && color && { color }) }}>
        {!hideIcon && (Icon ? <Icon /> : !iconType && item.legendIcon ? item.legendIcon :
          <LegendSymbol type={iconType} size={iconSize} color={color} />)}
        {format ? format(label, item, index) : label}
      </span>
    })}{children}
  </div>
})
