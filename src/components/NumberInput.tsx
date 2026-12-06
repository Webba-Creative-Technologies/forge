import { forwardRef, useState, useRef, useEffect } from 'react'
import { Add20Regular, Subtract20Regular } from '@fluentui/react-icons'
import { useInteractionState } from '../hooks/useInteractionState'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'

// NUMBER INPUT
export interface NumberInputProps {
  /** Current number for a controlled field. Use the empty string for a blank field. */
  value?: number | ''
  /** Initial number for an uncontrolled field, restored by native form reset. */
  defaultValue?: number | ''
  /** Called with the updated number or an empty string, without a DOM event. */
  onValueChange?: (value: number | '') => void
  onBlur?: React.FocusEventHandler<HTMLInputElement>
  id?: string
  name?: string
  form?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
  'aria-required'?: boolean | 'true' | 'false'
  /** Lower bound enforced when committing a value or using a step control. */
  min?: number
  /** Upper bound enforced when committing a value or using a step control. */
  max?: number
  /** Amount added or subtracted by each step. Fractional steps are supported. */
  step?: number
  /** Decimal places used to round the committed number. */
  precision?: number
  label?: string
  hint?: string
  error?: string
  required?: boolean
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Choose the presentation of the field and its step controls. */
  variant?: 'default' | 'stepper' | 'inline'
  /** Display the increment and decrement buttons. */
  showButtons?: boolean
  /** Keep cleared input empty when the field loses focus. */
  allowEmpty?: boolean
  /** Display a unit or currency before the value. The submitted value stays numeric. */
  prefix?: string
  /** Display a unit after the value. The submitted value stays numeric. */
  suffix?: string
  className?: string
  style?: React.CSSProperties
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  onBlur,
  id, name, form,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  min,
  max,
  step = 1,
  precision,
  label,
  hint,
  error,
  required,
  placeholder = '0',
  disabled,
  readOnly: isReadOnly,
  size = 'md',
  variant = 'default',
  showButtons = true,
  allowEmpty = false,
  prefix,
  suffix,
  className,
  style
}, forwardedRef) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const value = controlledValue ?? uncontrolledValue
  const readOnly = isReadOnly || (controlledValue !== undefined && !onValueChange)
  const { focused, bind: focusBind } = useInteractionState()
  const [localValue, setLocalValue] = useState(value === '' ? '' : String(value))
  const formRef = useRef<HTMLInputElement>(null)
  const currentValue = useRef(value)
  const fieldIds = useFieldIds(id)
  const feedbackId = error ? fieldIds.errorId : hint ? fieldIds.hintId : undefined
  const describedBy = mergeDescriptions(ariaDescribedBy, feedbackId)
  const groupProps = {
    id: fieldIds.id, role: 'group', 'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy ?? (label ? fieldIds.labelId : undefined),
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : ariaInvalid
  }
  const formValue = <input ref={formRef} type="hidden" name={name} form={form} value={value} disabled={disabled} />

  function onChange(next: number | '') {
    if (Object.is(currentValue.current, next)) return
    currentValue.current = next
    if (controlledValue === undefined) setUncontrolledValue(next)
    onValueChange?.(next)
  }

  useNativeReset(formRef, () => {
    const resetValue = controlledValue ?? defaultValue
    if (controlledValue === undefined) setUncontrolledValue(resetValue)
    setLocalValue(String(resetValue))
  })

  useEffect(() => {
    currentValue.current = value
    setLocalValue(value === '' ? '' : String(value))
  }, [value])

  const sizeStyles = {
    xs: { height: 28, fontSize: '0.72rem',   padding: '0 0.375rem', buttonSize: 20 },
    sm: { height: 32, fontSize: '0.75rem',   padding: '0 0.5rem',   buttonSize: 24 },
    md: { height: 40, fontSize: '0.8125rem', padding: '0 0.75rem',  buttonSize: 32 },
    lg: { height: 48, fontSize: '0.875rem',  padding: '0 1rem',     buttonSize: 40 },
    xl: { height: 56, fontSize: '0.9375rem', padding: '0 1.25rem',  buttonSize: 48 }
  }

  const styles = sizeStyles[size]

  const clamp = (val: number): number => {
    let result = val
    if (min !== undefined) result = Math.max(min, result)
    if (max !== undefined) result = Math.min(max, result)
    if (precision !== undefined) {
      result = Number(result.toFixed(precision))
    }
    return result
  }

  const increment = () => {
    if (disabled || readOnly) return
    const newValue = clamp((currentValue.current || 0) + step)
    onChange(newValue)
  }

  const decrement = () => {
    if (disabled || readOnly) return
    const newValue = clamp((currentValue.current || 0) - step)
    onChange(newValue)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value

    // Allow empty
    if (inputVal === '') {
      setLocalValue('')
      if (allowEmpty) onChange('')
      return
    }

    // Allow negative sign and decimal point while typing
    if (inputVal === '-' || inputVal === '.' || inputVal === '-.') {
      setLocalValue(inputVal)
      return
    }

    const parsed = parseFloat(inputVal)
    if (!isNaN(parsed)) {
      setLocalValue(inputVal)
      onChange(clamp(parsed))
    }
  }

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    focusBind.onBlur?.()
    if (!disabled && !readOnly && localValue === '' && !allowEmpty && !required) {
      const defaultVal = min !== undefined ? min : 0
      setLocalValue(String(defaultVal))
      onChange(defaultVal)
    } else if (!disabled && !readOnly && localValue !== '' && localValue !== '-') {
      const parsed = parseFloat(localValue)
      if (!isNaN(parsed)) {
        const clamped = clamp(parsed)
        setLocalValue(String(clamped))
        onChange(clamped)
      }
    }
    onBlur?.(event)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || readOnly) return
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      increment()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      decrement()
    }
  }

  const boundValue = value === '' ? clamp(0) : value
  const canDecrement = min === undefined || boundValue > min
  const canIncrement = max === undefined || boundValue < max

  // Inline stepper variant
  if (variant === 'inline') {
    return (
      <div {...groupProps} className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, ...style }}>
        {formValue}
        {label && (
          <span id={fieldIds.labelId} style={{ fontSize: styles.fontSize, color: 'var(--text-secondary)' }}>
            {label}
            {required && <span style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
          </span>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={decrement}
            disabled={disabled || readOnly || !canDecrement}
            aria-label="Decrement"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.buttonSize,
              height: styles.buttonSize,
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--field-surface, var(--bg-secondary))',
              outlineColor: 'var(--focus-ring)',
              color: disabled || !canDecrement ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: disabled || !canDecrement ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Subtract20Regular style={{ fontSize: 16 }} />
          </button>
          <span style={{
            minWidth: 40,
            textAlign: 'center',
            fontSize: styles.fontSize,
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            {prefix}{value === '' ? '-' : value}{suffix}
          </span>
          <button
            type="button"
            onClick={increment}
            disabled={disabled || readOnly || !canIncrement}
            aria-label="Increment"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.buttonSize,
              height: styles.buttonSize,
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--field-surface, var(--bg-secondary))',
              outlineColor: 'var(--focus-ring)',
              color: disabled || !canIncrement ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: disabled || !canIncrement ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Add20Regular style={{ fontSize: 16 }} />
          </button>
        </div>
        {(hint || error) && <span id={feedbackId} style={{ color: error ? 'var(--error-text)' : 'var(--text-muted)', fontSize: '0.75rem' }}>{error || hint}</span>}
      </div>
    )
  }

  // Stepper variant (buttons only, no input)
  if (variant === 'stepper') {
    return (
      <div {...groupProps} className={className} style={style}>
        {formValue}
        {label && (
          <span id={fieldIds.labelId} style={{
            display: 'block',
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: 'var(--text-primary)',
            marginBottom: '0.375rem'
          }}>
            {label}
            {required && <span style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
          </span>
        )}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          backgroundColor: 'var(--field-surface, var(--bg-secondary))'
        }}>
          <button
            type="button"
            onClick={decrement}
            disabled={disabled || readOnly || !canDecrement}
            aria-label="Decrement"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.height,
              height: styles.height,
              border: 'none',
              borderRight: '1px solid var(--border-color)',
              backgroundColor: 'transparent',
              outlineColor: 'var(--focus-ring)',
              outlineOffset: -2,
              color: disabled || !canDecrement ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: disabled || !canDecrement ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Subtract20Regular />
          </button>
          <span style={{
            minWidth: 60,
            padding: '0 1rem',
            textAlign: 'center',
            fontSize: styles.fontSize,
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            {prefix}{value === '' ? '0' : value}{suffix}
          </span>
          <button
            type="button"
            onClick={increment}
            disabled={disabled || readOnly || !canIncrement}
            aria-label="Increment"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.height,
              height: styles.height,
              border: 'none',
              borderLeft: '1px solid var(--border-color)',
              backgroundColor: 'transparent',
              outlineColor: 'var(--focus-ring)',
              outlineOffset: -2,
              color: disabled || !canIncrement ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: disabled || !canIncrement ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Add20Regular />
          </button>
        </div>
        {(hint || error) && (
          <p id={feedbackId} style={{
            margin: '0.375rem 0 0',
            fontSize: '0.75rem',
            color: error ? 'var(--error-text)' : 'var(--text-muted)'
          }}>
            {error || hint}
          </p>
        )}
      </div>
    )
  }

  // Default variant (input with optional buttons)
  return (
    <div className={className} style={style}>
      {formValue}
      {label && (
        <label htmlFor={fieldIds.id} style={{
          display: 'block',
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '0.375rem'
        }}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
        </label>
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        height: styles.height,
        border: `1px solid ${error ? 'var(--error-text)' : 'var(--border-color)'}`,
        outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined,
        outlineOffset: 2,
        borderRadius: 'var(--radius-md)',
        backgroundColor: disabled ? 'var(--bg-tertiary)' : 'var(--field-surface, var(--bg-secondary))',
        transition: 'border-color 0.15s ease',
        overflow: 'hidden'
      }}>
        {showButtons && (
          <button
            type="button"
            onClick={decrement}
            disabled={disabled || readOnly || !canDecrement}
            aria-label="Decrement"
            tabIndex={-1}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.height,
              height: '100%',
              border: 'none',
              borderRight: '1px solid var(--border-color)',
              backgroundColor: 'transparent',
              color: disabled || !canDecrement ? 'var(--text-muted)' : 'var(--text-secondary)',
              cursor: disabled || !canDecrement ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.15s ease, color 0.15s ease'
            }}
            className="interactive-nav"
          >
            <Subtract20Regular style={{ fontSize: 18 }} />
          </button>
        )}

        {prefix && (
          <span style={{ paddingLeft: '0.75rem', color: 'var(--text-muted)', fontSize: styles.fontSize }}>
            {prefix}
          </span>
        )}

        <input
          ref={forwardedRef}
          id={fieldIds.id}
          form={form}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          value={localValue}
          onChange={handleInputChange}
          onFocus={focusBind.onFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          aria-valuenow={typeof value === 'number' ? value : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={error ? true : ariaInvalid}
          aria-required={required || ariaRequired}
          style={{
            flex: 1,
            height: '100%',
            border: 'none',
            outline: 'none',
            backgroundColor: 'transparent',
            fontSize: styles.fontSize,
            color: 'var(--text-primary)',
            textAlign: 'center',
            padding: styles.padding,
            minWidth: 0
          }}
        />

        {suffix && (
          <span style={{ paddingRight: '0.75rem', color: 'var(--text-muted)', fontSize: styles.fontSize }}>
            {suffix}
          </span>
        )}

        {showButtons && (
          <button
            type="button"
            onClick={increment}
            disabled={disabled || readOnly || !canIncrement}
            aria-label="Increment"
            tabIndex={-1}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: styles.height,
              height: '100%',
              border: 'none',
              borderLeft: '1px solid var(--border-color)',
              backgroundColor: 'transparent',
              color: disabled || !canIncrement ? 'var(--text-muted)' : 'var(--text-secondary)',
              cursor: disabled || !canIncrement ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.15s ease, color 0.15s ease'
            }}
            className="interactive-nav"
          >
            <Add20Regular style={{ fontSize: 18 }} />
          </button>
        )}
      </div>
      {(hint || error) && (
        <p id={feedbackId} style={{
          margin: '0.375rem 0 0',
          fontSize: '0.75rem',
          color: error ? 'var(--error-text)' : 'var(--text-muted)'
        }}>
          {error || hint}
        </p>
      )}
    </div>
  )
})
