import { type ReactNode, type KeyboardEvent, useState, useRef } from 'react'
import { useInteractionState } from '../hooks/useInteractionState'

// PILLS SHARED TRACK
export interface TrackPillOption {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

export interface TrackPillsProps {
  options: TrackPillOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'default' | 'pill' | 'ghost'
  fullWidth?: boolean
  disabled?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
}

const sizeConfig = {
  xs: { padding: '0.125rem 0.5rem',    fontSize: '0.7rem',    height: 28, outerPadding: 2 },
  sm: { padding: '0.25rem 0.625rem',   fontSize: '0.75rem',   height: 32, outerPadding: 3 },
  md: { padding: '0.375rem 0.875rem',  fontSize: '0.8125rem', height: 38, outerPadding: 4 },
  lg: { padding: '0.5rem 1.125rem',    fontSize: '0.875rem',  height: 44, outerPadding: 4 },
  xl: { padding: '0.625rem 1.375rem',  fontSize: '0.9375rem', height: 52, outerPadding: 4 }
}

export function TrackPills({
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  size = 'md',
  variant = 'default',
  fullWidth = false,
  disabled = false,
  'aria-label': ariaLabel = 'Options',
  'aria-labelledby': ariaLabelledBy
}: TrackPillsProps) {
  const [localValue, setLocalValue] = useState(defaultValue)
  const value = controlledValue ?? options.find(option => option.id === localValue && !option.disabled)?.id
    ?? options.find(option => !option.disabled)?.id
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  const enabledOptions = disabled ? [] : options.filter(option => !option.disabled)
  const tabStop = enabledOptions.find(option => option.id === value) ?? enabledOptions[0]

  function onChange(next: string) {
    if (controlledValue === undefined) setLocalValue(next)
    onValueChange?.(next)
  }

  const moveSelection = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
    if (!keys.includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return
    const current = enabledOptions.findIndex(option => option.id === id)
    if (current < 0) return

    const rtl = event.currentTarget.ownerDocument.defaultView?.getComputedStyle(event.currentTarget).direction === 'rtl'
    const forward = event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
    const last = enabledOptions.length - 1
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
      : (current + (forward ? 1 : -1) + enabledOptions.length) % enabledOptions.length

    event.preventDefault()
    const option = enabledOptions[next]
    optionRefs.current.get(option.id)?.focus()
    if (option.id !== value) onChange(option.id)
  }

  const config = sizeConfig[size]

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'stretch',
        flexWrap: 'wrap',
        backgroundColor: variant === 'ghost' ? 'transparent' : 'var(--bg-tertiary)',
        borderRadius: variant === 'pill' ? 99 : 'var(--radius-md)',
        padding: config.outerPadding,
        boxSizing: 'border-box',
        width: fullWidth ? '100%' : 'fit-content',
        maxWidth: '100%',
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : undefined
      }}
    >
      {options.map(option => {
        const isActive = option.id === value
        return (
          <TrackPillButton
            key={option.id}
            option={option}
            isActive={isActive}
            size={size}
            variant={variant}
            fullWidth={fullWidth}
            disabled={disabled || !!option.disabled}
            tabIndex={option.id === tabStop?.id ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={event => moveSelection(event, option.id)}
            buttonRef={el => {
              if (el) optionRefs.current.set(option.id, el)
              else optionRefs.current.delete(option.id)
            }}
          />
        )
      })}
    </div>
  )
}

// SHARED TRACK OPTION
interface TrackPillButtonProps {
  option: TrackPillOption
  isActive: boolean
  size: NonNullable<TrackPillsProps['size']>
  variant: NonNullable<TrackPillsProps['variant']>
  fullWidth: boolean
  disabled: boolean
  tabIndex: number
  onClick: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
  buttonRef: (el: HTMLButtonElement | null) => void
}

function TrackPillButton({ option, isActive, size, variant, fullWidth, disabled, tabIndex, onClick, onKeyDown, buttonRef }: TrackPillButtonProps) {
  const { hovered, bind } = useInteractionState({ enabled: !disabled })
  const config = sizeConfig[size]

  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      className="forge-pills-track-option"
      aria-checked={isActive}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      {...bind}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.375rem',
        padding: config.padding,
        fontSize: config.fontSize,
        fontWeight: 500,
        color: isActive ? 'var(--forge-pills-track-selected-text, var(--text-primary))'
          : hovered ? 'var(--text-primary)' : 'var(--text-secondary)',
        outlineColor: 'var(--forge-pills-track-focus, var(--focus-ring))',
        outlineOffset: 2,
        backgroundColor: isActive
          ? (variant === 'ghost' ? 'var(--forge-pills-track-selected-fill, var(--bg-tertiary))'
            : 'var(--forge-pills-track-selected-fill, var(--bg-secondary))')
          : hovered ? 'var(--bg-subtle)'
          : 'transparent',
        border: 'none',
        borderRadius: variant === 'pill' ? 99 : 'var(--radius-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: option.disabled ? 0.4 : 1,
        flex: fullWidth ? '1 1 0' : undefined,
        minWidth: 0,
        maxWidth: '100%',
        overflowWrap: 'anywhere',
        boxShadow: 'none',
        userSelect: 'none'
      }}
    >
      {option.icon && (
        <span aria-hidden="true" style={{ display: 'flex', fontSize: size === 'sm' ? 14 : size === 'md' ? 16 : 18 }}>
          {option.icon}
        </span>
      )}
      {option.label}
    </button>
  )
}
