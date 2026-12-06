import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { TrackPills, type TrackPillsProps } from './PillsTrack'

// PILLS (Standalone filter pills)
interface PillOption {
  id: string
  label: React.ReactNode
  disabled?: boolean
  count?: number
}

interface FilterPillsProps {
  mode?: 'filter'
  options: PillOption[]
  value: string | string[]
  onChange: (id: string) => void
  disabled?: boolean
  multiple?: boolean
  'aria-label'?: string
}

export type PillsProps = FilterPillsProps | (TrackPillsProps & { mode: 'track' })

export function Pills(props: PillsProps) {
  if (props.mode === 'track') {
    const { mode: _mode, ...trackProps } = props
    return <TrackPills {...trackProps} />
  }
  return <FilterPills {...props} />
}

function FilterPills({ options, value, onChange, multiple = false, disabled = false, 'aria-label': ariaLabel }: FilterPillsProps) {
  const isSelected = (id: string) =>
    multiple && Array.isArray(value) ? value.includes(id) : value === id

  const [focusedId, setFocusedId] = useState<string>()
  const enabled = options.filter(option => !option.disabled)
  const tabStop = enabled.find(option => option.id === focusedId)
    ?? enabled.find(option => isSelected(option.id)) ?? enabled[0]

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const index = enabled.findIndex(option => option.id === id)
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let next: number
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = enabled.length - 1; break
      case 'ArrowLeft': next = index + (rtl ? 1 : -1); break
      case 'ArrowRight': next = index + (rtl ? -1 : 1); break
      default: return
    }
    event.preventDefault()
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(':scope > button:enabled')
    buttons?.[(next + enabled.length) % enabled.length]?.focus()
  }

  return (
    <div role="group" aria-label={ariaLabel} style={{ display: 'inline-flex', maxWidth: '100%', gap: '0.5rem', flexWrap: 'wrap' }}>
      {options.map(opt => (
        <button
          key={opt.id}
          type="button"
          disabled={disabled || opt.disabled}
          tabIndex={opt.id === tabStop?.id ? 0 : -1}
          onFocus={() => setFocusedId(opt.id)}
          onKeyDown={event => moveFocus(event, opt.id)}
          aria-pressed={isSelected(opt.id)}
          onClick={() => onChange(opt.id)}
          style={{
            padding: '0.375rem 0.75rem',
            borderRadius: 'var(--radius-xl)',
            border: 'none',
            backgroundColor: isSelected(opt.id) ? 'var(--bg-active)' : 'var(--bg-tertiary)',
            color: isSelected(opt.id) ? 'var(--text-primary)' : 'var(--text-secondary)',
            outlineColor: 'var(--focus-ring)',
            fontSize: '0.8125rem',
            fontWeight: 500,
            fontFamily: 'inherit',
            cursor: disabled || opt.disabled ? 'not-allowed' : 'pointer',
            opacity: disabled || opt.disabled ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            transition: 'all 0.15s ease'
          }}
        >
          {opt.label}
          {typeof opt.count === 'number' && (
            <span style={{
              backgroundColor: isSelected(opt.id) ? 'color-mix(in srgb, currentColor 20%, transparent)' : 'var(--bg-secondary)',
              padding: '0.125rem 0.375rem',
              borderRadius: 'var(--radius-lg)',
              fontSize: '0.6875rem'
            }}>
              {opt.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
