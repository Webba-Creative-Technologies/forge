import '../styles/rating.css'
import { useId, useState } from 'react'
import { Star20Filled, Star20Regular, StarHalf20Filled } from '@fluentui/react-icons'

// RATING
interface RatingProps {
  value: number
  onChange?: (value: number) => void
  max?: number
  size?: 'sm' | 'md' | 'lg'
  color?: string
  readOnly?: boolean
  allowHalf?: boolean
  showValue?: boolean
  label?: string
  className?: string
  style?: React.CSSProperties
}

export function Rating({
  value,
  onChange,
  max = 5,
  size = 'md',
  color = 'var(--warning)',
  readOnly = false,
  allowHalf = false,
  showValue = false,
  label,
  className,
  style
}: RatingProps) {
  const name = useId()
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const displayValue = (readOnly ? null : hoverValue) ?? value
  const step = allowHalf ? 0.5 : 1
  const iconSize = { sm: 16, md: 20, lg: 28 }[size]
  const gap = { sm: 2, md: 4, lg: 6 }[size]

  return (
    <div className={className} style={style}>
      {label && <div data-slot="rating-label">{label}</div>}
      <div role={readOnly ? 'img' : 'radiogroup'}
        aria-label={readOnly ? `${label ?? 'Rating'}: ${value} out of ${max}` : label ?? 'Rating'}
        data-slot="rating" style={{ gap }}
        onPointerLeave={() => setHoverValue(null)} onPointerCancel={() => setHoverValue(null)}
        onKeyDown={() => setHoverValue(null)}>
        {Array.from({ length: max }, (_, index) => {
          const filled = displayValue >= index + 1
          const half = allowHalf && !filled && displayValue >= index + 0.5
          const Icon = filled ? Star20Filled : half ? StarHalf20Filled : Star20Regular
          return <span key={index} data-slot="rating-star" data-interactive={readOnly ? undefined : ''}
            style={{ color: filled || half ? color : 'var(--text-muted)' }}>
            <Icon aria-hidden="true" data-half={half || undefined} style={{ width: iconSize, height: iconSize }} />
            {!readOnly && (allowHalf ? [0.5, 1] : [1]).map(part => {
              const score = index + part
              return <input key={part} type="radio" name={name} value={score}
                aria-label={`${score} out of ${max}`} checked={value === score}
                onChange={() => onChange?.(score)}
                onPointerMove={event => { if (event.pointerType !== 'touch') setHoverValue(score) }}
                style={{ insetInlineStart: part === 1 ? `${(1 - step) * 100}%` : 0, width: `${step * 100}%` }} />
            })}
          </span>
        })}
        {showValue && <span aria-hidden="true" data-slot="rating-value">{value.toFixed(allowHalf ? 1 : 0)}</span>}
      </div>
    </div>
  )
}

// RATING DISPLAY (Read-only compact)
interface RatingDisplayProps {
  value: number
  max?: number
  size?: 'sm' | 'md'
  color?: string
  showCount?: number
}

export function RatingDisplay({
  value,
  max = 5,
  size = 'sm',
  color = 'var(--warning)',
  showCount
}: RatingDisplayProps) {
  const iconSize = size === 'sm' ? 14 : 18

  return (
    <div role="img" aria-label={`${value} out of ${max}${showCount === undefined ? '' : `, ${showCount} reviews`}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <Star20Filled style={{ width: iconSize, height: iconSize, color }} />
      <span style={{
        fontSize: size === 'sm' ? '0.75rem' : '0.875rem',
        fontWeight: 600,
        color: 'var(--text-primary)'
      }}>
        {value.toFixed(1)}
      </span>
      {showCount !== undefined && (
        <span style={{
          fontSize: size === 'sm' ? '0.6875rem' : '0.8125rem',
          color: 'var(--text-muted)'
        }}>
          ({showCount})
        </span>
      )}
    </div>
  )
}
