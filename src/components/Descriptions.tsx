import { useId, type CSSProperties, type ReactNode } from 'react'
import { Heading } from './Typography'
import '../styles/descriptions.css'

export interface DescriptionItem {
  label: string
  value: ReactNode
  /** Number of available columns the pair occupies. */
  span?: number
}

interface DescriptionsProps {
  items: DescriptionItem[]
  title?: string
  /** Maximum number of columns. Narrow containers use fewer columns. */
  columns?: 1 | 2 | 3 | 4
  layout?: 'horizontal' | 'vertical'
  bordered?: boolean
  size?: 'sm' | 'md' | 'lg'
  labelWidth?: number | string
  colon?: boolean
  className?: string
  style?: CSSProperties
}

function displayValue(value: ReactNode) {
  return value == null || value === '' || typeof value === 'boolean' ? '–' : value
}

export function Descriptions({
  items,
  title,
  columns = 2,
  layout = 'horizontal',
  bordered = true,
  size = 'md',
  labelWidth,
  colon = true,
  className,
  style
}: DescriptionsProps) {
  const titleId = useId()
  const gridStyle = {
    '--descriptions-columns': columns,
    '--descriptions-label-width': typeof labelWidth === 'number' ? labelWidth + 'px' : labelWidth
  } as CSSProperties

  return (
    <div data-forge-part="descriptions" className={className} style={style}>
      {title && <Heading level={3} size="md" id={titleId}>{title}</Heading>}
      <dl className="forge-descriptions-grid" aria-labelledby={title ? titleId : undefined}
        data-bordered={bordered} data-layout={layout} data-size={size} style={gridStyle}>
        {items.map(({ label, value, span = 1 }, index) => (
          <div className="forge-descriptions-pair" key={index}
            style={{ '--descriptions-span': Number.isFinite(span) ? Math.max(1, Math.trunc(span)) : 1 } as CSSProperties}>
            <dt>{label}{colon && <span aria-hidden="true">:</span>}</dt>
            <dd>{displayValue(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

interface DescriptionListProps {
  items: Array<{ label: string; value: ReactNode }>
  direction?: 'horizontal' | 'vertical'
  gap?: number
  className?: string
  style?: CSSProperties
}

export function DescriptionList({
  items,
  direction = 'vertical',
  gap = 12,
  className,
  style
}: DescriptionListProps) {
  return (
    <dl data-forge-part="description-list" data-direction={direction} className={className} style={{ gap, ...style }}>
      {items.map(({ label, value }, index) => (
        <div key={index}>
          <dt>{label}</dt>
          <dd>{displayValue(value)}</dd>
        </div>
      ))}
    </dl>
  )
}
