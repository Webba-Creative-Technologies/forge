import type { AriaAttributes, CSSProperties, ReactNode } from 'react'
import { ArrowDown16Regular, ArrowUp16Regular } from '@fluentui/react-icons'
import { Card } from './Card'
import { Sparkline } from './Charts'
import '../styles/kpi-card.css'

// KPI CARD
// Compact dashboard tile: label + big numeric value + optional delta line
// + optional inline sparkline. Used in KPI strips on every dashboard.
//
// @example
//   <KpiCard
//     label="Net worth"
//     value="$1,247,832"
//     delta={{ text: '+11.4%', tone: 'up' }}
//     sparkline={[100, 102, 101, 105, 110, 108, 114]}
//   />

export type KpiTone = 'up' | 'down' | 'flat' | 'brand'

const TONE_COLOR: Record<KpiTone, string> = {
  up: 'var(--success-text)',
  down: 'var(--error-text)',
  flat: 'var(--text-muted)',
  brand: 'var(--brand-text)'
}

export interface KpiCardProps extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'> {
  /** Small uppercase label above the value. */
  label: ReactNode
  /** The headline figure. Pass a string (already formatted) or a node for custom typography. */
  value: ReactNode
  /** Optional decorative icon opposite the label. */
  icon?: ReactNode
  /** Icon color. */
  color?: string
  /** Supporting text below the value. */
  subtitle?: string
  /** Percentage change, rounded to a whole percent. Zero hides the comparison. */
  change?: number
  /** Comparison period displayed beside a numeric change. */
  changeLabel?: string
  /** Additional chart below the metric. */
  chart?: ReactNode
  /** Optional delta caption rendered in the footer row. `tone` colours it. */
  delta?: { text: ReactNode; tone?: KpiTone }
  /** Optional sparkline data. */
  sparkline?: number[]
  /** Accessible summary of a meaningful trend. Omit for a decorative sparkline. */
  sparkLabel?: string
  /** Sparkline stroke colour. Defaults to the delta tone, or brand if no delta. */
  sparkColor?: string
  /** Sparkline width in px. @default 88 */
  sparkWidth?: number
  /** Sparkline height in px. @default 36 */
  sparkHeight?: number
  /** Show the hover treatment on a passive tile too. Defaults to whether onClick is present. */
  hoverable?: boolean
  /** Padding on the underlying Card. @default 'md' */
  padding?: 'sm' | 'md' | 'lg'
  className?: string
  style?: CSSProperties
  onClick?: () => void
}

export function KpiCard({
  label,
  value,
  icon,
  color = 'var(--brand-primary)',
  subtitle,
  change,
  changeLabel,
  chart,
  delta,
  sparkline,
  sparkLabel,
  sparkColor,
  sparkWidth = 88,
  sparkHeight = 36,
  hoverable,
  padding = 'md',
  className,
  style,
  onClick,
  ...aria
}: KpiCardProps) {
  const numericChange = !delta && typeof change === 'number' && Number.isFinite(change) && change !== 0
  const tone = numericChange ? (change > 0 ? 'up' : 'down') : delta?.tone
  const deltaColor = tone ? TONE_COLOR[tone] : 'var(--text-secondary)'
  const sparkStroke = sparkColor ?? (tone ? TONE_COLOR[tone] : 'var(--brand-primary)')

  const hasDelta = delta?.text != null && typeof delta.text !== 'boolean' && delta.text !== ''
  const hasSpark = sparkline && sparkline.filter(Number.isFinite).length >= 2
  const chartWidth = Number.isFinite(sparkWidth) && sparkWidth > 0 ? sparkWidth : 88
  const chartHeight = Number.isFinite(sparkHeight) && sparkHeight > 0 ? sparkHeight : 36

  return (
    <Card
      {...aria}
      padding={padding}
      hoverable={hoverable ?? Boolean(onClick)}
      className={className}
      data-kpi-card=""
      style={style}
      onClick={onClick}
    >
      <div data-kpi-label="">
        {label}
        {icon != null && <span data-kpi-icon="" aria-hidden="true" style={{ color }}>{icon}</span>}
      </div>
      <div data-kpi-value="">{value}</div>
      {subtitle && <div data-kpi-subtitle="">{subtitle}</div>}
      {(hasDelta || numericChange || hasSpark) && <div data-kpi-footer="">
        {hasDelta && <span data-kpi-delta="" style={{ color: deltaColor }}>{delta?.text}</span>}
        {numericChange && <span data-kpi-delta="" data-kpi-change="" style={{ color: deltaColor }}>
          {change > 0
            ? <ArrowUp16Regular role="img" aria-label="Increasing" />
            : <ArrowDown16Regular role="img" aria-label="Decreasing" />}
          {Math.abs(Math.round(change))}%
          {changeLabel && <span data-kpi-period="">{changeLabel}</span>}
        </span>}
        {hasSpark && <div data-kpi-spark="" style={{ width: chartWidth }}
          role={sparkLabel ? 'img' : undefined} aria-label={sparkLabel} aria-hidden={sparkLabel ? undefined : true}>
          <div aria-hidden="true" data-kpi-plot="">
            <Sparkline data={sparkline} width={chartWidth} height={chartHeight} color={sparkStroke} />
          </div>
        </div>}
      </div>}
      {chart != null && <div data-kpi-chart="">{chart}</div>}
    </Card>
  )
}
