import { useState, useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Z_INDEX, SHADOWS } from '../constants'
import { getSolidColorForeground, getWhiteVioletFill } from './themeContrast'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { adaptChartData, chartColor, chartDomain, chartRatio, finiteChartValue, formatChartValue } from './chartData'

const CHART_PRIMARY = 'var(--chart-primary)'

function chartNavigation(label: string, count: number, index: number | null, select: (index: number | null) => void) {
  if (!count) return {}
  return {
    tabIndex: 0,
    role: 'group',
    'aria-label': `${label}. Use arrow keys to explore values.`,
    onFocus: () => select(index ?? 0),
    onBlur: () => select(null),
    onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      const current = index ?? 0
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          select(Math.max(0, current - 1))
          break
        case 'ArrowRight':
        case 'ArrowDown':
          select(Math.min(count - 1, current + 1))
          break
        case 'Home':
          select(0)
          break
        case 'End':
          select(count - 1)
          break
        case 'Escape':
          if (index === null) return
          select(null)
          event.stopPropagation()
          break
        default:
          return
      }
      event.preventDefault()
    },
  }
}

function ChartAnnouncement({ children }: { children: ReactNode }) {
  return (
    <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
      {children}
    </span>
  )
}

// TYPES
export interface ChartDataPoint {
  label: string
  value: number
  color?: string
}

// RICH TOOLTIP COMPONENT
interface ChartTooltipProps {
  visible: boolean
  children: ReactNode
}

function ChartTooltip({ visible, children }: ChartTooltipProps) {
  if (!visible) return null

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: '100%',
        marginBottom: 8,
        backgroundColor: 'var(--bg-dropdown)',
        borderRadius: 'min(var(--radius-md), 12px)',
        padding: '0.5rem 0.75rem',
        boxShadow: 'var(--shadow-popover)',
        zIndex: Z_INDEX.dropdown,
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        transform: 'translateX(-50%) scale(1)',
        opacity: 1,
        transformOrigin: 'center bottom'
      }}
    >
      {children}
      <div style={{
        position: 'absolute',
        bottom: -6,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 0,
        height: 0,
        borderLeft: '6px solid transparent',
        borderRight: '6px solid transparent',
        borderTop: '6px solid var(--bg-dropdown)'
      }} />
    </div>
  )
}

// BAR CHART
interface BarChartProps {
  data: ChartDataPoint[]
  height?: number
  showLabels?: boolean
  showValues?: boolean
  animated?: boolean
  horizontal?: boolean
  color?: string
  barRadius?: number
}

export function BarChart({
  data,
  height = 180,
  showLabels = true,
  showValues = true,
  animated = true,
  horizontal = false,
  color = CHART_PRIMARY,
  barRadius = 6
}: BarChartProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const domain = chartDomain(data.map(item => item.value), true)
  const baseline = chartRatio(0, domain) * 100
  const total = data.reduce((sum, item) => sum + (finiteChartValue(item.value) ?? 0), 0)
  const getShare = (value: number | null) => value !== null && Number.isFinite(total) && total !== 0
    ? `${((value / total) * 100).toFixed(0)}% of total`
    : null
  const active = hoveredIndex === null ? undefined : data[hoveredIndex]
  const navigation = chartNavigation('Bar chart', data.length, active ? hoveredIndex : null, setHoveredIndex)
  const announcement = <ChartAnnouncement>{active && `${active.label}: ${formatChartValue(finiteChartValue(active.value))}`}</ChartAnnouncement>
  const violetFill = getWhiteVioletFill(color)
  const fill = color === 'var(--brand-primary)' ? 'var(--brand-fill)' : violetFill ?? color
  const valueColor = color === CHART_PRIMARY
    ? 'var(--chart-on-primary)'
    : color === 'var(--brand-primary)' ? 'var(--brand-on-primary)' : violetFill ? '#fff' : getSolidColorForeground(color, '#fff')

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 100)
      return () => clearTimeout(timer)
    }
  }, [animated])

  if (horizontal) {
    return (
      <div {...navigation} className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflow: 'visible', position: 'relative' }}>
        {announcement}
        {data.map((item, index) => {
          const value = finiteChartValue(item.value)
          const endpoint = chartRatio(value ?? 0, domain) * 100
          const percentage = Math.abs(endpoint - baseline)
          const isHovered = hoveredIndex === index
          const share = getShare(value)

          return (
            <div
              key={index}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onPointerDown={event => { if (event.pointerType !== 'mouse') setHoveredIndex(index) }}
            >
              {showLabels && (
                <span style={{
                  width: 80,
                  fontSize: '0.75rem',
                  color: isHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textAlign: 'right',
                  flexShrink: 0,
                  transition: 'color 0.2s ease'
                }}>
                  {item.label}
                </span>
              )}
              <div style={{
                flex: 1,
                height: 28,
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: barRadius,
                overflow: 'visible',
                position: 'relative'
              }}>
                <div style={{
                  width: hasAnimated ? `${percentage}%` : '0%',
                  position: 'absolute',
                  left: `${Math.min(endpoint, baseline)}%`,
                  boxSizing: 'border-box',
                  height: '100%',
                  backgroundColor: fill,
                  borderRadius: barRadius,
                  transition: `width 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 60}ms, transform 0.2s ease`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: showValues && percentage > 20 ? '0.625rem' : 0,
                  transform: isHovered ? 'scaleY(1.08)' : 'scaleY(1)',
                  transformOrigin: 'left center',
                  boxShadow: isHovered ? `0 0 16px color-mix(in srgb, ${color} 31%, transparent)` : 'none'
                }}>
                  {showValues && percentage > 20 && (
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: valueColor,
                      opacity: hasAnimated ? 1 : 0,
                      transition: 'opacity 0.3s ease 0.4s'
                    }}>
                      {formatChartValue(value)}
                    </span>
                  )}
                </div>

                {/* Tooltip centré sur la barre */}
                <ChartTooltip visible={isHovered}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {formatChartValue(value)}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                    {share}
                  </div>
                </ChartTooltip>
              </div>
              {showValues && percentage <= 20 && (
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: isHovered ? 600 : 400,
                  color: isHovered ? 'var(--text-primary)' : 'var(--text-muted)',
                  minWidth: 36,
                  transition: 'all 0.2s ease'
                }}>
                  {formatChartValue(value)}
                </span>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div {...navigation} className="animate-fadeIn" style={{ height, overflow: 'visible', position: 'relative' }}>
      {announcement}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: showLabels ? height - 36 : height,
        gap: '0.75rem',
        padding: '0 0.5rem'
      }}>
        {data.map((item, index) => {
          const value = finiteChartValue(item.value)
          const endpoint = chartRatio(value ?? 0, domain) * 100
          const percentage = Math.abs(endpoint - baseline)
          const share = getShare(value)
          const isHovered = hoveredIndex === index

          return (
            <div
              key={index}
              style={{
                flex: 1,
                maxWidth: 56,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative'
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onPointerDown={event => { if (event.pointerType !== 'mouse') setHoveredIndex(index) }}
            >
              <div style={{
                width: '100%',
                borderRadius: barRadius,
                height: showLabels ? height - 40 : height - 4,
                position: 'relative'
              }}>
                {/* Tooltip at bar height */}
                {isHovered && (
                  <div style={{
                    position: 'absolute',
                    bottom: `${Math.max(baseline, endpoint)}%`,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    marginBottom: 8,
                    backgroundColor: 'var(--bg-dropdown)',
                    borderRadius: 'min(var(--radius-md), 12px)',
                    padding: '0.5rem 0.75rem',
                    boxShadow: 'var(--shadow-popover)',
                    zIndex: Z_INDEX.dropdown,
                    whiteSpace: 'nowrap'
                  }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {formatChartValue(value)}
                    </div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                      {share}
                    </div>
                    <div style={{
                      position: 'absolute',
                      bottom: -6,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 0,
                      height: 0,
                      borderLeft: '6px solid transparent',
                      borderRight: '6px solid transparent',
                      borderTop: '6px solid var(--bg-dropdown)'
                    }} />
                  </div>
                )}

                <div style={{
                  width: '100%',
                  height: hasAnimated ? `${percentage}%` : '0%',
                  backgroundColor: fill,
                  borderRadius: barRadius,
                  transition: `height 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 60}ms, transform 0.2s ease`,
                  position: 'absolute',
                  bottom: `${Math.min(baseline, endpoint)}%`,
                  boxSizing: 'border-box',
                  transform: isHovered ? 'scaleX(1.1)' : 'scaleX(1)',
                  boxShadow: isHovered ? `0 -4px 20px color-mix(in srgb, ${color} 38%, transparent)` : 'none',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  paddingTop: percentage > 10 ? '0.375rem' : 0,
                }}>
                  {showValues && !isHovered && percentage > 10 && (
                    <span style={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      color: valueColor,
                      opacity: hasAnimated ? 1 : 0,
                      transition: `opacity 0.3s ease ${index * 60 + 400}ms`
                    }}>
                      {formatChartValue(value)}
                    </span>
                  )}
                </div>
                {showValues && !isHovered && percentage <= 10 && (
                  <span style={{ position: 'absolute', bottom: `${Math.max(baseline, endpoint)}%`, fontSize: '0.6875rem' }}>
                    {formatChartValue(value)}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {showLabels && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-around',
          marginTop: '0.625rem',
          padding: '0 0.5rem'
        }}>
          {data.map((item, index) => (
            <span key={index} style={{
              flex: 1,
              maxWidth: 56,
              fontSize: '0.6875rem',
              color: hoveredIndex === index ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: hoveredIndex === index ? 500 : 400,
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease'
            }}>
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// LINE CHART (Smooth monotone curves)
interface LineChartProps {
  data: number[]
  labels?: string[]
  width?: number | string
  height?: number
  color?: string
  fillColor?: string
  showDots?: boolean
  animated?: boolean
  smooth?: boolean
  showTooltip?: boolean
  showGrid?: boolean
  gridLines?: number
  showYLabels?: boolean
  showXLabels?: boolean
}

// Monotone cubic interpolation - prevents overshooting
type PlotPoint = { x: number; y: number }

function monotonePath(points: PlotPoint[]): string {
  if (points.length < 2) return ''
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`
  }

  let path = `M ${points[0].x} ${points[0].y}`

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]

    // Control point distance (1/3 of horizontal distance)
    const dx = (p1.x - p0.x) / 3

    // Simple horizontal control points for smooth but non-overshooting curves
    const cp1x = p0.x + dx
    const cp1y = p0.y
    const cp2x = p1.x - dx
    const cp2y = p1.y

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`
  }

  return path
}

function plotPaths(points: (PlotPoint | null)[], smooth: boolean, baseline: number) {
  const runs: PlotPoint[][] = []
  let run: PlotPoint[] | undefined
  for (const point of points) {
    if (!point) {
      run = undefined
      continue
    }
    if (!run) {
      run = []
      runs.push(run)
    }
    run.push(point)
  }
  const lines = runs.map(points => smooth && points.length > 1
    ? monotonePath(points)
    : points.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x} ${y}`).join(' '))
  return {
    line: lines.join(' '),
    area: lines.map((line, index) => {
      const points = runs[index]
      return `${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`
    }).join(' '),
  }
}

function indexRatio(index: number, count: number) {
  return count > 1 ? index / (count - 1) : 0.5
}

function ChartCursor({ x }: { x: number }) {
  return <div data-forge-part="chart-cursor" aria-hidden="true" style={{
    position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 1,
    backgroundColor: 'var(--text-secondary)', opacity: 0.35, pointerEvents: 'none',
  }} />
}

export function LineChart({
  data,
  labels = [],
  width = '100%',
  height = 140,
  color = CHART_PRIMARY,
  fillColor,
  showDots = true,
  animated = true,
  smooth = true,
  showTooltip = true,
  showGrid = true,
  gridLines = 5,
  showYLabels = false,
  showXLabels = false
}: LineChartProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const domain = chartDomain(data)
  const uniqueId = useId()

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 50)
      return () => clearTimeout(timer)
    }
  }, [animated])

  // Padding en pourcentage
  const paddingX = 4
  const paddingY = 12

  const points = Array.from(data, (candidate, index) => {
    const value = finiteChartValue(candidate)
    if (value === null) return null
    const x = paddingX + indexRatio(index, data.length) * (100 - paddingX * 2)
    const y = paddingY + (1 - chartRatio(value, domain)) * (100 - paddingY * 2)
    return { x, y }
  })

  const { line: pathData, area: areaPath } = plotPaths(points, smooth, 100 - paddingY + 8)
  const activeIndex = hoveredIndex !== null && hoveredIndex < data.length ? hoveredIndex : null

  // Generate Y axis values
  const yLabels = Array.from({ length: gridLines }).map((_, i) => {
    const ratio = indexRatio(i, gridLines)
    const value = domain[1] * (1 - ratio) + domain[0] * ratio
    return Math.round(value)
  })

  return (
    <div className="animate-fadeIn" style={{ width, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {/* Y axis labels */}
        {showYLabels && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height,
            paddingTop: `${paddingY * height / 100}px`,
            paddingBottom: `${paddingY * height / 100}px`,
            minWidth: 28,
            boxSizing: 'border-box'
          }}>
            {yLabels.map((val, i) => (
              <span key={i} style={{
                fontSize: '0.625rem',
                color: 'var(--text-muted)',
                textAlign: 'right',
                lineHeight: 1
              }}>
                {val}
              </span>
            ))}
          </div>
        )}

        {/* Chart area */}
        <div {...(showTooltip && chartNavigation('Line chart', data.length, activeIndex, setHoveredIndex))}
          style={{ flex: 1, height, position: 'relative' }}>
          {showTooltip && <ChartAnnouncement>{activeIndex !== null &&
            `${labels[activeIndex] ?? activeIndex + 1}: ${formatChartValue(finiteChartValue(data[activeIndex]))}`}
          </ChartAnnouncement>}
          {/* Grid SVG (no animation) */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              top: 0,
              left: 0
            }}
          >
            {/* Horizontal grid lines */}
            {showGrid && (
              <g>
                {Array.from({ length: gridLines }).map((_, i) => {
                  const yPercent = paddingY + indexRatio(i, gridLines) * (100 - paddingY * 2)
                  return (
                    <line
                      key={`h-${i}`}
                      x1={0}
                      y1={yPercent}
                      x2={100}
                      y2={yPercent}
                      stroke="var(--border-subtle)"
                      strokeWidth="0.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  )
                })}
              </g>
            )}
          </svg>

          {/* Line and fill SVG with clip animation */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              top: 0,
              left: 0,
              clipPath: hasAnimated ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
              transition: animated ? 'clip-path 1.2s ease-out' : 'none'
            }}
          >
            <defs>
              <linearGradient id={`${uniqueId}-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={fillColor || color} stopOpacity="0.3" />
                <stop offset="70%" stopColor={fillColor || color} stopOpacity="0.05" />
                <stop offset="100%" stopColor={fillColor || color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Area fill */}
            <path
              d={areaPath}
              fill={`url(#${uniqueId}-fill)`}
              style={{
                opacity: hasAnimated ? 1 : 0,
                transition: 'opacity 0.6s ease 0.4s'
              }}
            />

            {/* Main line */}
            <path
              d={pathData}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

      {showTooltip && activeIndex !== null && points[activeIndex] && <ChartCursor x={points[activeIndex].x} />}
      {/* Hover hit-areas. Mounted when EITHER `showDots` or `showTooltip`
          is on, so a chart with no visible dots still receives hover and
          renders its tooltip. The hit area is a 28px square centred on
          each data point; the dot itself only renders when `showDots`. */}
      {(showDots || showTooltip) && points.map((point, index) => {
        if (!point) return null
        const isActive = hoveredIndex === index
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: `${point.x}%`,
              top: `${point.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: isActive ? 10 : 1
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onPointerDown={event => { if (event.pointerType !== 'mouse') setHoveredIndex(index) }}
          >
            {/* Hit area, always wider than the visible dot so dotless
                charts still get a usable hover target. */}
            <div style={{
              width: 28,
              height: 28,
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              cursor: showTooltip ? 'crosshair' : 'default'
            }} />

            {/* Visible dot; only when showDots is on, OR when this point
                is the active hover target (so a dotless chart still pops
                a marker at the cursor while the tooltip is open). */}
            {(showDots || isActive) && (
              <div style={{
                width: isActive ? 12 : 8,
                height: isActive ? 12 : 8,
                borderRadius: '50%',
                backgroundColor: isActive ? 'white' : color,
                border: `2.5px solid ${color}`,
                opacity: hasAnimated ? 1 : 0,
                transform: `scale(${hasAnimated ? 1 : 0})`,
                transition: showDots
                  ? `all 0.2s ease, opacity 0.25s ease ${indexRatio(index, data.length) * 1000 + 200}ms, transform 0.3s ease ${indexRatio(index, data.length) * 1000 + 200}ms`
                  : 'all 0.15s ease',
                boxShadow: isActive ? `0 0 12px ${color}` : `0 2px 4px rgba(0,0,0,0.2)`
              }} />
            )}

            {/* Tooltip */}
            <ChartTooltip visible={showTooltip && isActive}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                {labels[index] && (
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                    {labels[index]}
                  </span>
                )}
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {data[index]}
                </span>
              </div>
            </ChartTooltip>
          </div>
        )
      })}
        </div>
      </div>

      {/* X axis labels */}
      {showXLabels && labels.length > 0 && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginLeft: showYLabels ? 36 : 0,
          paddingLeft: `${paddingX}%`,
          paddingRight: `${paddingX}%`
        }}>
          {labels.map((label, i) => (
            <span key={i} style={{
              fontSize: '0.6875rem',
              color: 'var(--text-muted)',
              textAlign: 'center'
            }}>
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}


// SPARKLINE (Mini inline chart)
interface SparklineProps {
  data: number[]
  width?: number
  height?: number
  color?: string
  trend?: 'up' | 'down' | 'neutral'
  /** Show a small hover tooltip with the value at the nearest data point. @default false */
  showTooltip?: boolean
  /** Optional X-axis labels (one per data point) shown in the tooltip. */
  labels?: string[]
  /** Format function for the tooltip value. Defaults to a 2-decimal toString. */
  valueFormatter?: (value: number, index: number) => string
}

export function Sparkline({
  data,
  width = 120,
  height = 36,
  color,
  trend,
  showTooltip = false,
  labels,
  valueFormatter
}: SparklineProps) {
  const [hasAnimated, setHasAnimated] = useState(false)
  const uniqueId = useId()
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => setHasAnimated(true), 100)
    return () => clearTimeout(timer)
  }, [])

  if (!data?.length) {
    return (
      <svg style={{ width, height }}>
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="var(--border-color)" strokeWidth="1" />
      </svg>
    )
  }

  const domain = chartDomain(data)

  // Use semantic colors from theme
  const trendColor = trend === 'up'
    ? 'var(--success-text)'
    : trend === 'down'
      ? 'var(--error-text)'
      : color || CHART_PRIMARY

  const padding = 4
  const points = Array.from(data, (candidate, index) => ({
    x: padding + indexRatio(index, data.length) * (100 - padding * 2),
    value: finiteChartValue(candidate),
    y: padding + (1 - chartRatio(finiteChartValue(candidate) ?? 0, domain)) * (100 - padding * 2)
  }))

  const { line: pathData, area: areaPath } = plotPaths(points.map(point => point.value === null ? null : point), true, 100 - padding)
  const lastPoint = points[points.length - 1]

  // Hover handler: convert pointer X within the SVG to the nearest data
  // index. Bound the index to [0, data.length - 1] so end-edge moves still
  // resolve cleanly. Skipped entirely when showTooltip is off so passive
  // sparkline rendering stays free of hover work.
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement> | React.PointerEvent<HTMLDivElement>) => {
    if (!showTooltip) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    const idx = Math.max(0, Math.min(data.length - 1, Math.round(ratio * (data.length - 1))))
    setHoveredIndex(idx)
  }

  const onMouseLeave = () => setHoveredIndex(null)

  const hovered = hoveredIndex !== null ? points[hoveredIndex] : undefined
  const fmt = valueFormatter ?? ((v: number) => v.toFixed(2))
  const activeValue = hoveredIndex !== null && hovered && hovered.value !== null
    ? fmt(hovered.value, hoveredIndex)
    : formatChartValue(null)

  return (
    <div
      ref={containerRef}
      {...(showTooltip && chartNavigation('Sparkline', data.length, hovered ? hoveredIndex : null, setHoveredIndex))}
      style={{ position: 'relative', width, height, cursor: showTooltip ? 'crosshair' : 'default' }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onPointerDown={event => { if (event.pointerType !== 'mouse') onMouseMove(event) }}
    >
      {showTooltip && <ChartAnnouncement>{hoveredIndex !== null && hovered &&
        `${labels?.[hoveredIndex] ?? hoveredIndex + 1}: ${activeValue}`}</ChartAnnouncement>}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          width: '100%',
          height: '100%',
          overflow: 'visible',
          clipPath: hasAnimated ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
          transition: 'clip-path 0.8s ease-out'
        }}
      >
        <defs>
          <linearGradient id={uniqueId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={trendColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Area fill */}
        <path
          d={areaPath}
          fill={`url(#${uniqueId})`}
          style={{
            opacity: hasAnimated ? 1 : 0,
            transition: 'opacity 0.4s ease 0.3s'
          }}
        />

        {/* Line */}
        <path
          d={pathData}
          fill="none"
          stroke={trendColor}
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* End dot - positioned outside SVG to avoid stretching */}
      {lastPoint.value !== null && <div
        style={{
          position: 'absolute',
          left: `${lastPoint.x}%`,
          top: `${lastPoint.y}%`,
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: trendColor,
          transform: `translate(-50%, -50%) scale(${hasAnimated ? 1 : 0})`,
          opacity: hasAnimated ? 1 : 0,
          transition: 'opacity 0.2s ease 0.7s, transform 0.3s ease 0.7s'
        }}
      />}

      {showTooltip && hovered && (
        <>
          <ChartCursor x={hovered.x} />
          {/* Hover dot replaces the end dot at the cursor position. */}
          <div
            style={{
              position: 'absolute',
              left: `${hovered.x}%`,
              top: `${hovered.y}%`,
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: trendColor,
              boxShadow: `0 0 0 3px color-mix(in srgb, ${trendColor} 20%, transparent)`,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none'
            }}
          />
          {/* Mini tooltip above the hovered point. */}
          <div
            style={{
              position: 'absolute',
              left: `${hovered.x}%`,
              top: `${hovered.y}%`,
              transform: 'translate(-50%, calc(-100% - 10px))',
              backgroundColor: 'var(--bg-dropdown)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px 8px',
              fontSize: 11,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 4px 12px -4px rgba(0, 0, 0, 0.18)',
              zIndex: 1
            }}
          >
            {labels?.[hoveredIndex!] && (
              <span style={{ color: 'var(--text-muted)', marginRight: 6 }}>{labels[hoveredIndex!]}</span>
            )}
            {activeValue}
          </div>
        </>
      )}
    </div>
  )
}

// PROGRESS RING (Bigger default size)
interface ProgressRingProps {
  value: number // 0-100
  size?: number
  thickness?: number
  color?: string
  showLabel?: boolean
  animated?: boolean
  label?: string
  className?: string
  style?: React.CSSProperties
}

export function ProgressRing({
  value: requestedValue,
  size = 90,
  thickness = 10,
  color = CHART_PRIMARY,
  showLabel = true,
  animated = true,
  label,
  className,
  style
}: ProgressRingProps) {
  const value = Math.min(100, Math.max(0, finiteChartValue(requestedValue) ?? 0))
  const reduced = useReducedMotion()
  const shouldAnimate = animated && !reduced
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [displayValue, setDisplayValue] = useState(0)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (value / 100) * circumference

  useEffect(() => {
    if (shouldAnimate) {
      const timer = setTimeout(() => setHasAnimated(true), 100)
      return () => clearTimeout(timer)
    }
  }, [shouldAnimate])

  // Animate counter
  useEffect(() => {
    if (!shouldAnimate) {
      setDisplayValue(Math.round(value))
      return
    }
    if (!hasAnimated) return

    const duration = 800
    const startTime = Date.now()
    const startValue = displayValue

    let frame = 0
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(startValue + (value - startValue) * eased))

      if (progress < 1) {
        frame = requestAnimationFrame(animate)
      }
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [hasAnimated, shouldAnimate, value])

  const innerSize = size - thickness * 2
  const glowPadding = 4

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={className || "animate-fadeIn"}
      style={{
      position: 'relative',
      width: size + glowPadding * 2,
      height: size + glowPadding * 2,
      padding: glowPadding,
      ...style
    }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}
      >
        {/* Background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-tertiary)"
          strokeWidth={thickness}
        />

        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeDasharray={circumference}
          strokeDashoffset={!shouldAnimate || hasAnimated ? strokeDashoffset : circumference}
          strokeLinecap="round"
          style={{
            transition: shouldAnimate ? 'stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
            filter: `drop-shadow(0 0 2px ${color}40)`
          }}
        />
      </svg>

      {/* Center content */}
      {(showLabel || label) && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: innerSize,
          height: innerSize,
          textAlign: 'center'
        }}>
          {showLabel && (
            <span style={{
              fontSize: size >= 100 ? '1.5rem' : size >= 80 ? '1.125rem' : size >= 60 ? '0.875rem' : '0.75rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1
            }}>
              {shouldAnimate ? displayValue : Math.round(value)}%
            </span>
          )}
          {label && (
            <span style={{
              fontSize: size >= 100 ? '0.75rem' : size >= 80 ? '0.6875rem' : '0.5rem',
              color: 'var(--text-muted)',
              marginTop: '0.125rem',
              lineHeight: 1
            }}>
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// GROUPED BAR CHART (Multiple series side by side)
export interface GroupedBarDataPoint {
  label: string
  values: number[]
}

interface GroupedBarChartProps {
  data: GroupedBarDataPoint[]
  series: { name: string; color: string }[]
  height?: number
  showLabels?: boolean
  showValues?: boolean
  animated?: boolean
  horizontal?: boolean
  barRadius?: number
  showLegend?: boolean
}

export function GroupedBarChart({
  data,
  series,
  height = 200,
  showLabels = true,
  showValues = true,
  animated = true,
  horizontal = false,
  barRadius = 4,
  showLegend = true
}: GroupedBarChartProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [hoveredBar, setHoveredBar] = useState<{ groupIndex: number; seriesIndex: number } | null>(null)

  const domain = chartDomain(data.flatMap(group => group.values), true)
  const baseline = chartRatio(0, domain) * 100
  const positions = data.flatMap((group, groupIndex) => group.values.map((_, seriesIndex) => ({ groupIndex, seriesIndex })))
  const current = positions.findIndex(point => point.groupIndex === hoveredBar?.groupIndex && point.seriesIndex === hoveredBar?.seriesIndex)
  const active = positions[current]
  const navigation = chartNavigation('Grouped bar chart', positions.length, active ? current : null,
    index => setHoveredBar(index === null ? null : positions[index]))
  const announcement = <ChartAnnouncement>{active && [
    data[active.groupIndex].label,
    series[active.seriesIndex]?.name ?? `Series ${active.seriesIndex + 1}`,
    formatChartValue(finiteChartValue(data[active.groupIndex].values[active.seriesIndex])),
  ].join('. ')}</ChartAnnouncement>

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 100)
      return () => clearTimeout(timer)
    }
  }, [animated])

  if (horizontal) {
    return (
      <div {...navigation} className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {announcement}
        {/* Legend */}
        {showLegend && (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {series.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: 'var(--radius-xs)', backgroundColor: s.color }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.name}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((group, groupIndex) => (
            <div key={groupIndex} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {showLabels && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  {group.label}
                </span>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {group.values.map((candidate, seriesIndex) => {
                  const value = finiteChartValue(candidate)
                  const endpoint = chartRatio(value ?? 0, domain) * 100
                  const percentage = Math.abs(endpoint - baseline)
                  const fill = series[seriesIndex]?.color || chartColor(seriesIndex)
                  const isHovered = hoveredBar?.groupIndex === groupIndex && hoveredBar?.seriesIndex === seriesIndex

                  return (
                    <div
                      key={seriesIndex}
                      style={{ height: 20, backgroundColor: 'var(--bg-tertiary)', borderRadius: barRadius, position: 'relative', overflow: 'hidden' }}
                      onMouseEnter={() => setHoveredBar({ groupIndex, seriesIndex })}
                      onMouseLeave={() => setHoveredBar(null)}
                      onPointerDown={event => { if (event.pointerType !== 'mouse') setHoveredBar({ groupIndex, seriesIndex }) }}
                    >
                      <div style={{
                        width: hasAnimated ? `${percentage}%` : '0%',
                        height: '100%',
                        position: 'absolute',
                        left: `${Math.min(baseline, endpoint)}%`,
                        backgroundColor: fill,
                        borderRadius: barRadius,
                        transition: `width 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${(groupIndex * series.length + seriesIndex) * 40}ms`,
                        transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)',
                        boxShadow: isHovered ? `0 0 12px color-mix(in srgb, ${fill} 31%, transparent)` : 'none'
                      }} />

                      {/* Tooltip */}
                      {isHovered && (
                        <div style={{
                          position: 'absolute',
                          top: '50%',
                          left: Math.min(80, Math.max(endpoint, 20)) + '%',
                          transform: 'translate(-50%, -50%)',
                          backgroundColor: 'var(--bg-dropdown)',
                          padding: '0.25rem 0.5rem',
                          borderRadius: 'var(--radius-xs)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          boxShadow: SHADOWS.medium.lg,
                          whiteSpace: 'nowrap',
                          zIndex: 10
                        }}>
                          {series[seriesIndex]?.name ?? `Series ${seriesIndex + 1}`}: {formatChartValue(value)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Vertical grouped bars
  return (
    <div {...navigation} className="animate-fadeIn" style={{ height, display: 'flex', flexDirection: 'column' }}>
      {announcement}
      {/* Legend */}
      {showLegend && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {series.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <div style={{ width: 10, height: 10, borderRadius: 'var(--radius-xs)', backgroundColor: s.color }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Chart area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-around',
          gap: '1rem',
          padding: '0 0.5rem'
        }}>
          {data.map((group, groupIndex) => (
            <div
              key={groupIndex}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: '0.25rem',
                height: '100%'
              }}
            >
              {group.values.map((candidate, seriesIndex) => {
                const value = finiteChartValue(candidate)
                const endpoint = chartRatio(value ?? 0, domain) * 100
                const percentage = Math.abs(endpoint - baseline)
                const fill = series[seriesIndex]?.color || chartColor(seriesIndex)
                const isHovered = hoveredBar?.groupIndex === groupIndex && hoveredBar?.seriesIndex === seriesIndex

                return (
                  <div
                    key={seriesIndex}
                    style={{
                      width: `${100 / Math.max(series.length, group.values.length, 1)}%`,
                      maxWidth: 32,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      position: 'relative'
                    }}
                    onMouseEnter={() => setHoveredBar({ groupIndex, seriesIndex })}
                    onMouseLeave={() => setHoveredBar(null)}
                    onPointerDown={event => { if (event.pointerType !== 'mouse') setHoveredBar({ groupIndex, seriesIndex }) }}
                  >
                    {/* Tooltip */}
                    {isHovered && (
                      <div style={{
                        position: 'absolute',
                        bottom: `${Math.max(baseline, endpoint) + 5}%`,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'var(--bg-dropdown)',
                        padding: '0.375rem 0.625rem',
                        borderRadius: 'min(var(--radius-sm), 12px)',
                        fontSize: '0.75rem',
                        boxShadow: SHADOWS.medium.lg,
                        whiteSpace: 'nowrap',
                        zIndex: 10
                      }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatChartValue(value)}</div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{series[seriesIndex]?.name}</div>
                      </div>
                    )}

                    {showValues && !isHovered && (
                      <span style={{
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        marginBottom: '0.25rem',
                        opacity: hasAnimated ? 1 : 0,
                        transition: 'opacity 0.3s ease 0.5s'
                      }}>
                        {formatChartValue(value)}
                      </span>
                    )}

                    <div style={{
                      width: '100%',
                      borderRadius: barRadius,
                      height: showLabels ? 'calc(100% - 24px)' : '100%',
                      position: 'relative'
                    }}>
                      <div style={{
                        width: '100%',
                        height: hasAnimated ? `${percentage}%` : '0%',
                        backgroundColor: fill,
                        borderRadius: barRadius,
                        transition: `height 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${(groupIndex * series.length + seriesIndex) * 40}ms`,
                        position: 'absolute',
                        bottom: `${Math.min(baseline, endpoint)}%`,
                        transform: isHovered ? 'scaleX(1.15)' : 'scaleX(1)',
                        boxShadow: isHovered ? `0 -4px 16px color-mix(in srgb, ${fill} 38%, transparent)` : 'none'
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* Labels */}
        {showLabels && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-around',
            marginTop: '0.5rem',
            gap: '1rem',
            padding: '0 0.5rem'
          }}>
            {data.map((group, index) => (
              <span key={index} style={{
                flex: 1,
                fontSize: '0.6875rem',
                color: hoveredBar?.groupIndex === index ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: hoveredBar?.groupIndex === index ? 500 : 400,
                textAlign: 'center',
                transition: 'all 0.2s ease'
              }}>
                {group.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// MULTI LINE CHART (Multiple series)
export interface LineSeriesData {
  name: string
  data: number[]
  color: string
}

interface MultiLineChartProps {
  series: LineSeriesData[]
  labels?: string[]
  width?: number | string
  height?: number
  showDots?: boolean
  animated?: boolean
  smooth?: boolean
  showLegend?: boolean
  showArea?: boolean
  showGrid?: boolean
  gridLines?: number
  showYLabels?: boolean
  showXLabels?: boolean
}

export function MultiLineChart({
  series,
  labels = [],
  width = '100%',
  height = 180,
  showDots = true,
  animated = true,
  smooth = true,
  showLegend = true,
  showArea = true,
  showGrid = true,
  gridLines = 5,
  showYLabels = false,
  showXLabels = false
}: MultiLineChartProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [activeIndex, setHoveredIndex] = useState<number | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const uniqueId = useId()
  const domain = chartDomain(series.flatMap(item => item.data))
  const dataLength = series.reduce((length, item) => Math.max(length, item.data.length), labels.length)
  const hoveredIndex = activeIndex !== null && activeIndex < dataLength ? activeIndex : null

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 100)
      return () => clearTimeout(timer)
    }
  }, [animated])

  const paddingX = 2
  const paddingY = 10

  const getXPercent = (index: number) => paddingX + indexRatio(index, dataLength) * (100 - paddingX * 2)
  const pointSets = series.map(item => Array.from(item.data, (candidate, index) => {
    const value = finiteChartValue(candidate)
    if (value === null) return null
    return { x: getXPercent(index), y: paddingY + (1 - chartRatio(value, domain)) * (100 - paddingY * 2) }
  }))
  const paths = pointSets.map(points => plotPaths(points, smooth, 100 - paddingY + 8))

  // Handle mouse move to find nearest data point
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement> | React.PointerEvent<HTMLDivElement>) => {
    if (!chartRef.current || !dataLength) return
    const rect = chartRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const relativeX = x / rect.width

    // Account for paddingX
    const chartWidth = 100 - paddingX * 2
    const adjustedX = (relativeX * 100 - paddingX) / chartWidth

    // Find nearest index
    const index = Math.round(adjustedX * (dataLength - 1))
    const clampedIndex = Math.max(0, Math.min(dataLength - 1, index))
    setHoveredIndex(clampedIndex)
  }

  // Generate Y axis values
  const yLabels = Array.from({ length: gridLines }).map((_, i) => {
    const ratio = indexRatio(i, gridLines)
    const value = domain[1] * (1 - ratio) + domain[0] * ratio
    return Math.round(value)
  })

  return (
    <div className="animate-fadeIn" style={{ width, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* Legend */}
      {showLegend && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {series.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <div style={{ width: 12, height: 3, borderRadius: 'var(--radius-xs)', backgroundColor: s.color }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Chart with axis labels */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {/* Y axis labels */}
          {showYLabels && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height,
              paddingTop: `${paddingY * height / 100}px`,
              paddingBottom: `${paddingY * height / 100}px`,
              minWidth: 28,
              boxSizing: 'border-box'
            }}>
              {yLabels.map((val, i) => (
                <span key={i} style={{
                  fontSize: '0.625rem',
                  color: 'var(--text-muted)',
                  textAlign: 'right',
                  lineHeight: 1
                }}>
                  {val}
                </span>
              ))}
            </div>
          )}

          {/* Chart area */}
          <div
            ref={chartRef}
            {...chartNavigation('Multi-line chart', dataLength, hoveredIndex, setHoveredIndex)}
            style={{ flex: 1, height, position: 'relative', overflow: 'visible', cursor: 'crosshair' }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredIndex(null)}
            onPointerDown={event => { if (event.pointerType !== 'mouse') handleMouseMove(event) }}
          >
            <ChartAnnouncement>{hoveredIndex !== null && [
              labels[hoveredIndex] ?? hoveredIndex + 1,
              ...series.map(item => `${item.name}: ${formatChartValue(finiteChartValue(item.data[hoveredIndex]))}`),
            ].join('. ')}</ChartAnnouncement>
            {/* Grid SVG (no animation) */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
            >
              {/* Horizontal grid lines */}
              {showGrid && (
                <g>
                  {Array.from({ length: gridLines }).map((_, i) => {
                    const yPercent = paddingY + indexRatio(i, gridLines) * (100 - paddingY * 2)
                    return (
                      <line
                        key={`h-${i}`}
                        x1={0}
                        y1={yPercent}
                        x2={100}
                        y2={yPercent}
                        stroke="var(--border-subtle)"
                        strokeWidth="0.5"
                        vectorEffect="non-scaling-stroke"
                      />
                    )
                  })}
                </g>
              )}
            </svg>

            {/* Lines and areas SVG with clip animation */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                top: 0,
                left: 0,
                overflow: 'visible',
                pointerEvents: 'none',
                clipPath: hasAnimated ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
                transition: animated ? 'clip-path 1.2s ease-out' : 'none'
              }}
            >
              <defs>
                {series.map((s, i) => (
                  <linearGradient key={i} id={`${uniqueId}-fill-${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={s.color} stopOpacity="0.25" />
                    <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>

              {/* Areas (if enabled) */}
              {showArea && paths.map(({ area }, seriesIndex) => {
                return (
                  <path
                    key={`area-${seriesIndex}`}
                    d={area}
                    fill={`url(#${uniqueId}-fill-${seriesIndex})`}
                    style={{
                      opacity: hasAnimated ? 1 : 0,
                      transition: `opacity 0.6s ease 0.4s`
                    }}
                  />
                )
              })}

              {/* Lines */}
              {series.map((s, seriesIndex) => {
                return (
                  <path
                    key={`line-${seriesIndex}`}
                    d={paths[seriesIndex].line}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )
              })}
            </svg>

        {hoveredIndex !== null && <ChartCursor x={getXPercent(hoveredIndex)} />}

        {/* Dots at hovered position */}
        {hoveredIndex !== null && series.map((s, seriesIndex) => {
          const point = pointSets[seriesIndex][hoveredIndex]
          if (!point) return null

          return (
            <div
              key={seriesIndex}
              style={{
                position: 'absolute',
                left: `${point.x}%`,
                top: `${point.y}%`,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 5
              }}
            >
              <div style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: s.color,
                border: '2px solid var(--bg-primary)',
                boxShadow: `0 0 8px ${s.color}`
              }} />
            </div>
          )
        })}

        {/* Combined tooltip */}
        {hoveredIndex !== null && (
          <div
            style={{
              position: 'absolute',
              left: `${getXPercent(hoveredIndex)}%`,
              top: 8,
              transform: 'translateX(-50%)',
              backgroundColor: 'var(--bg-dropdown)',
              padding: '0.5rem 0.75rem',
              borderRadius: 'min(var(--radius-md), 12px)',
              boxShadow: SHADOWS.medium.xl,
              zIndex: 20,
              minWidth: 120,
              pointerEvents: 'none'
            }}
          >
            {/* Label */}
            {labels[hoveredIndex] && (
              <div style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '0.375rem',
                paddingBottom: '0.375rem',
                borderBottom: '1px solid var(--border-subtle)'
              }}>
                {labels[hoveredIndex]}
              </div>
            )}

            {/* Values */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {series.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: s.color }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.name}</span>
                  </div>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {formatChartValue(finiteChartValue(s.data[hoveredIndex]))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Static dots (when not hovering) */}
        {showDots && hoveredIndex === null && (
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
            {series.map((s, seriesIndex) => {
              return pointSets[seriesIndex].map((point, pointIndex) => point && (
                <div
                  key={`${seriesIndex}-${pointIndex}`}
                  style={{
                    position: 'absolute',
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: s.color,
                    border: '2px solid var(--bg-primary)',
                    opacity: hasAnimated ? 1 : 0,
                    transition: 'opacity 0.3s ease'
                  }} />
                </div>
              ))
            })}
          </div>
        )}
          </div>
        </div>

        {/* X axis labels */}
        {showXLabels && labels.length > 0 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginLeft: showYLabels ? 36 : 0,
            paddingLeft: `${paddingX}%`,
            paddingRight: `${paddingX}%`
          }}>
            {labels.map((label, i) => (
              <span key={i} style={{
                fontSize: '0.6875rem',
                color: 'var(--text-muted)',
                textAlign: 'center'
              }}>
                {label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// STACKED AREA CHART
// Series of stacked filled areas. Optional normalize-to-100% mode for
// allocation-over-time, cohort-share-of-total, or budget-by-segment.
// API parallels MultiLineChart so swapping is mechanical.

interface StackedAreaSeries {
  name: string
  data: number[]
  color: string
}

interface StackedAreaChartProps {
  series: StackedAreaSeries[]
  labels?: string[]
  height?: number
  /** Normalize stacked values per column to 100% (for share/percentage views). @default false */
  normalize?: boolean
  animated?: boolean
  showGrid?: boolean
  gridLines?: number
  showXLabels?: boolean
  showYLabels?: boolean
  showTooltip?: boolean
  /** Format function for tooltip values. Defaults to a 2-decimal toString or % when normalized. */
  valueFormatter?: (value: number) => string
}

export function StackedAreaChart({
  series,
  labels = [],
  height = 240,
  normalize = false,
  animated = true,
  showGrid = true,
  gridLines = 4,
  showXLabels = false,
  showYLabels = false,
  showTooltip = true,
  valueFormatter
}: StackedAreaChartProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [activeIndex, setHoveredIndex] = useState<number | null>(null)

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 100)
      return () => clearTimeout(timer)
    }
  }, [animated])

  const rows = adaptChartData(labels, series.map((item, index) => ({ key: String(index), data: item.data })))
  const cols = rows.length
  if (!series.length || !cols) return null
  const hoveredIndex = activeIndex !== null && activeIndex < cols ? activeIndex : null

  const domainBounds: number[] = [0, 1]
  const stackedRows = rows.map(({ values }) => {
    const scale = Object.values(values).reduce<number>((max, value) => Math.max(max, Math.abs(value ?? 0)), 1)
    let positiveTotal = 0
    let negativeTotal = 0
    for (const value of Object.values(values)) {
      if (value !== null && value !== undefined) {
        positiveTotal += Math.max(0, value / scale)
        negativeTotal -= Math.min(0, value / scale)
      }
    }
    let positive = 0
    let negative = 0
    const segments = series.map((_, index) => {
      const value = values[index]
      if (value === null || value === undefined) return null
      const denominator = value < 0 ? negativeTotal : positiveTotal
      const display = normalize ? (denominator ? value / scale / denominator : 0) : value
      const start = value < 0 ? negative : positive
      const end = Math.min(Number.MAX_VALUE, Math.max(-Number.MAX_VALUE, start + display))
      if (value < 0) negative = end
      else positive = end
      return { start, end, display }
    })
    domainBounds.push(negative, positive)
    return segments
  })
  const domain = chartDomain(domainBounds, true)
  const padX = 2
  const padTop = 6
  const padBottom = 12

  const xAt = (i: number) => padX + indexRatio(i, cols) * (100 - padX * 2)
  const yAt = (v: number) => {
    return padTop + (1 - chartRatio(v, domain)) * (100 - padTop - padBottom)
  }

  const fmt = valueFormatter ?? ((v: number) => normalize ? `${(v * 100).toFixed(1)}%` : v.toFixed(2))

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement> | React.PointerEvent<HTMLDivElement>) => {
    if (!showTooltip) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    const idx = Math.max(0, Math.min(cols - 1, Math.round(ratio * (cols - 1))))
    setHoveredIndex(idx)
  }
  const onMouseLeave = () => setHoveredIndex(null)

  return (
    <div {...(showTooltip && chartNavigation('Stacked area chart', cols, hoveredIndex, setHoveredIndex))}
      style={{ position: 'relative', width: '100%', height }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onPointerDown={event => { if (event.pointerType !== 'mouse') onMouseMove(event) }}
    >
      {showTooltip && <ChartAnnouncement>{hoveredIndex !== null && [
        rows[hoveredIndex].label,
        ...series.map((item, index) => {
          const value = stackedRows[hoveredIndex][index]?.display
          return `${item.name}: ${value === undefined ? formatChartValue(null) : fmt(value)}`
        }),
      ].join('. ')}</ChartAnnouncement>}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          overflow: 'visible',
          clipPath: hasAnimated ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
          transition: animated ? 'clip-path 1s ease-out' : 'none'
        }}
      >
        {showGrid && Array.from({ length: gridLines }).map((_, i) => {
          const y = padTop + ((i + 1) / (gridLines + 1)) * (100 - padTop - padBottom)
          return (
            <line
              key={i}
              x1={padX} x2={100 - padX}
              y1={y} y2={y}
              stroke="var(--border-subtle)"
              strokeWidth="0.15"
            />
          )
        })}

        {series.map((s, idx) => {
          const runs: { upper: string[]; lower: string[] }[] = []
          let run: typeof runs[number] | undefined
          stackedRows.forEach((row, index) => {
            const segment = row[idx]
            if (!segment) {
              run = undefined
              return
            }
            if (!run) {
              run = { upper: [], lower: [] }
              runs.push(run)
            }
            run.upper.push(`${xAt(index)},${yAt(segment.end)}`)
            run.lower.push(`${xAt(index)},${yAt(segment.start)}`)
          })
          return (
            <path
              key={idx}
              d={runs.map(({ upper, lower }) => `M ${upper.join(' L ')} L ${lower.reverse().join(' L ')} Z`).join(' ')}
              fill={s.color}
              fillOpacity={hoveredIndex !== null ? 0.78 : 0.92}
              style={{ transition: 'fill-opacity 200ms ease' }}
            />
          )
        })}
      </svg>

      {showXLabels && labels.length > 0 && (
        <div style={{
          position: 'absolute',
          left: 0, right: 0, bottom: 0,
          display: 'flex',
          justifyContent: 'space-between',
          padding: `0 ${padX}%`
        }}>
          {labels.map((label, i) => (
            <span key={i} style={{
              fontSize: 10,
              color: 'var(--text-muted)',
              fontVariantNumeric: 'tabular-nums'
            }}>
              {label}
            </span>
          ))}
        </div>
      )}

      {showYLabels && (
        <div style={{
          position: 'absolute',
          left: 0, top: 0, bottom: 0,
          width: 36,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: `${padTop}% 0 ${padBottom}% 0`
        }}>
          {Array.from({ length: gridLines + 2 }).map((_, i) => {
            const ratio = 1 - i / (gridLines + 1)
            const value = domain[1] * ratio + domain[0] * (1 - ratio)
            return (
              <span key={i} style={{
                fontSize: 10,
                color: 'var(--text-muted)',
                fontVariantNumeric: 'tabular-nums'
              }}>
                {fmt(value)}
              </span>
            )
          })}
        </div>
      )}

      {showTooltip && hoveredIndex !== null && <ChartCursor x={xAt(hoveredIndex)} />}

      {showTooltip && hoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${xAt(hoveredIndex)}%`,
            top: 8,
            transform: hoveredIndex < cols / 2 ? 'translateX(8px)' : 'translateX(calc(-100% - 8px))',
            backgroundColor: 'var(--bg-dropdown)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '8px 10px',
            minWidth: 140,
            boxShadow: '0 8px 24px -8px rgba(0, 0, 0, 0.18)',
            pointerEvents: 'none',
            zIndex: 1
          }}
        >
          {labels[hoveredIndex] && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontVariantNumeric: 'tabular-nums' }}>
              {labels[hoveredIndex]}
            </div>
          )}
          {series.map((s, index) => {
            const display = stackedRows[hoveredIndex][index]?.display
            return (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                fontSize: 12,
                lineHeight: 1.5,
                color: 'var(--text-primary)'
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span aria-hidden style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                  {display === undefined ? formatChartValue(null) : fmt(display)}
                </span>
              </div>
            )
          }).reverse()}
        </div>
      )}
    </div>
  )
}

// STACKED BAR (horizontal segmented)
// One horizontal bar with multiple coloured segments. Distinct from the
// vertical BarChart (one bar per category): use this to show a single
// breakdown like asset mix, budget split, capacity by team, plan
// distribution. Percent-based by default.

interface StackedBarProps {
  data: ChartDataPoint[]
  /** Bar height in px. @default 12 */
  height?: number
  /** Render an inline legend below the bar. @default true */
  showLegend?: boolean
  /** Animate the segments expanding from the left on first render. @default true */
  animated?: boolean
  /** Format function for tooltip and legend values. Defaults to a percentage of total. */
  valueFormatter?: (value: number, total: number) => string
  /** Show a tooltip on segment hover. @default true */
  showTooltip?: boolean
}

export function StackedBar({
  data,
  height = 12,
  showLegend = true,
  animated = true,
  valueFormatter,
  showTooltip = true
}: StackedBarProps) {
  const [hasAnimated, setHasAnimated] = useState(!animated)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setHasAnimated(true), 80)
      return () => clearTimeout(timer)
    }
  }, [animated])

  const total = data.reduce((sum, item) => sum + Math.max(0, finiteChartValue(item.value) ?? 0), 0)
  const fmt = (value: number) => {
    const finite = finiteChartValue(value)
    if (finite === null) return formatChartValue(null)
    if (valueFormatter) return valueFormatter(finite, total)
    return total > 0 ? `${((Math.max(0, finite) / total) * 100).toFixed(1)}%` : '0%'
  }
  const active = hoveredIndex === null ? undefined : data[hoveredIndex]
  const activeLabel = active ? `${active.label}: ${fmt(active.value)}` : undefined

  return (
    <div {...(showTooltip && chartNavigation('Stacked bar', data.length, active ? hoveredIndex : null, setHoveredIndex))}
      style={{ width: '100%', position: 'relative' }}>
      {showTooltip && <>
        <ChartAnnouncement>{activeLabel}</ChartAnnouncement>
        <ChartTooltip visible={Boolean(activeLabel)}>{activeLabel}</ChartTooltip>
      </>}
      <div
        role="img"
        aria-label={`Stacked bar with ${data.length} segments`}
        style={{
          height,
          borderRadius: height / 2,
          overflow: 'hidden',
          display: 'flex',
          backgroundColor: 'var(--bg-tertiary)',
          position: 'relative'
        }}
      >
        {data.map((segment, i) => {
          const pct = total > 0 ? Math.max(0, finiteChartValue(segment.value) ?? 0) / total : 0
          const isHovered = hoveredIndex === i
          return (
            <div
              key={i}
              onMouseEnter={() => showTooltip && setHoveredIndex(i)}
              onMouseLeave={() => showTooltip && setHoveredIndex(null)}
              onPointerDown={event => { if (showTooltip && event.pointerType !== 'mouse') setHoveredIndex(i) }}
              style={{
                width: hasAnimated ? `${pct * 100}%` : 0,
                height: '100%',
                backgroundColor: segment.color || chartColor(i),
                transition: animated
                  ? `width 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${i * 80}ms, opacity 200ms ease`
                  : 'opacity 200ms ease',
                opacity: hoveredIndex !== null && !isHovered ? 0.55 : 1,
                cursor: showTooltip ? 'default' : 'auto'
              }}
            />
          )
        })}
      </div>

      {showLegend && (
        <div style={{
          marginTop: 14,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px 20px'
        }}>
          {data.map((segment, i) => (
            <span key={i} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12
            }}>
              <span aria-hidden style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                backgroundColor: segment.color || chartColor(i)
              }} />
              <span style={{ color: 'var(--text-secondary)' }}>{segment.label}</span>
              <span style={{
                color: 'var(--text-primary)',
                fontWeight: 500,
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                fontVariantNumeric: 'tabular-nums lining-nums'
              }}>
                {fmt(segment.value)}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}


