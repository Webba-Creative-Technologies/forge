import { forwardRef, useState, InputHTMLAttributes, ReactNode } from 'react'
import { Eye20Regular, EyeOff20Regular } from '@fluentui/react-icons'
import { SIZES } from './Button'
import { labelStyle } from './Input'
import { mergeDescriptions, useFieldIds } from '../hooks/useFieldControl'

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange' | 'type'> {
  label?: string
  error?: string
  hint?: string
  icon?: ReactNode
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showToggle?: boolean
  /** Accessible name of the reveal button. @default 'Show password' */
  showPasswordLabel?: string
  /** Accessible name of the conceal button. @default 'Hide password' */
  hidePasswordLabel?: string
  onValueChange?: (value: string) => void
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput({
  label,
  error,
  hint,
  icon,
  size = 'md',
  showToggle = true,
  showPasswordLabel = 'Show password',
  hidePasswordLabel = 'Hide password',
  required,
  disabled,
  onValueChange,
  value,
  id,
  className,
  style,
  ...props
}, ref) {
  const [visible, setVisible] = useState(false)
  const s = SIZES[size]
  const field = useFieldIds(id)

  return (
    <div className={className} style={style}>
      {label && (
        <label htmlFor={field.id} style={labelStyle}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
        </label>
      )}
      <div dir={props.dir} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && (
          <div style={{
            position: 'absolute',
            insetInlineStart: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
            height: s.height
          }}>
            {icon}
          </div>
        )}
        <input
          data-slot="password-input"
          ref={ref}
          {...props}
          id={field.id}
          type={visible ? 'text' : 'password'}
          value={value}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={mergeDescriptions(props['aria-describedby'], error ? field.errorId : hint ? field.hintId : undefined)}
          onChange={e => onValueChange?.(e.target.value)}
          style={{
            width: '100%',
            height: s.height,
            padding: s.padding,
            fontSize: s.fontSize,
            borderRadius: s.borderRadius,
            paddingInlineStart: icon ? '2.5rem' : undefined,
            paddingInlineEnd: showToggle ? '2.5rem' : undefined,
            backgroundColor: 'var(--field-surface, var(--bg-secondary))',
            border: `1px solid ${error ? 'var(--error-text)' : 'var(--border-color)'}`,
            outlineOffset: 2,
            color: 'var(--text-primary)',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'border-color 0.15s ease',
            opacity: disabled ? 0.5 : 1
          }}
          onFocus={e => {
            e.currentTarget.style.outline = 'var(--forge-focus-outline, 2px solid var(--focus-ring))'
            props.onFocus?.(e)
          }}
          onBlur={e => {
            e.currentTarget.style.outline = 'none'
            props.onBlur?.(e)
          }}
        />
        {showToggle && (
          <button
            type="button"
            aria-label={visible ? hidePasswordLabel : showPasswordLabel}
            aria-controls={field.id}
            disabled={disabled}
            onClick={() => setVisible(v => !v)}
            style={{
              position: 'absolute',
              insetInlineEnd: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 20,
              height: 20,
              padding: 0,
              backgroundColor: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            {visible ? <EyeOff20Regular style={{ fontSize: 16 }} /> : <Eye20Regular style={{ fontSize: 16 }} />}
          </button>
        )}
      </div>
      {error && (
        <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={field.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {hint}
        </p>
      )}
    </div>
  )
})
