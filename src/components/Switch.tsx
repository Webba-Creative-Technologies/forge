import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import '../styles/switch.css'
import { mergeDescriptions, useFieldIds, useNativeChecked } from '../hooks/useFieldControl'

// SWITCH / TOGGLE
export interface SwitchProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name' | 'value' | 'form' | 'required' | 'defaultChecked' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'aria-required' | 'dir' | 'className' | 'style' | 'title' | 'autoFocus'> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
  hint?: string
  error?: string
  size?: 'xs' | 'sm' | 'default' | 'md' | 'lg' | 'xl'
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  label,
  hint,
  error,
  size = 'md',
  dir, className, style,
  ...props
}, forwardedRef) {
  const field = useFieldIds(props.id)
  const { attach, selected, control } = useNativeChecked(checked, defaultChecked, onCheckedChange, forwardedRef)

  const Wrapper = label || hint ? 'label' : 'span'

  return (
    <div dir={dir} className={className} style={{ display: 'inline-flex', flexDirection: 'column', verticalAlign: 'middle', ...style }}>
    <Wrapper
      data-switch-control="" data-size={size}
      htmlFor={label || hint ? field.id : undefined}
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.625rem',
        cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1, userSelect: 'none' }}
    >
      {/* Hidden input for accessibility */}
      <input
        ref={attach}
        {...props}
        {...control}
        id={field.id}
        type="checkbox"
        role="switch"
        disabled={disabled}
        aria-checked={selected}
        aria-labelledby={props['aria-labelledby'] ?? (!props['aria-label'] && label ? field.labelId : undefined)}
        aria-describedby={mergeDescriptions(props['aria-describedby'], hint ? field.hintId : undefined, error ? field.errorId : undefined)}
        aria-invalid={error ? true : props['aria-invalid']}
        style={{ position: 'absolute', inset: 0, margin: 0, width: '100%', height: '100%', opacity: 0, zIndex: 2, cursor: 'inherit' }}
      />

      <span aria-hidden="true" data-slot="switch-track" data-size={size}>
        <span data-slot="switch-thumb" />
      </span>

      {/* Label and hint */}
      {(label || hint) && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
          {label && (
            <span id={field.labelId} style={{
              fontSize: '0.875rem',
              color: 'var(--text-primary)',
              lineHeight: 1.3
            }}>
              {label}
            </span>
          )}
          {hint && (
            <span id={field.hintId} style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              lineHeight: 1.4
            }}>
              {hint}
            </span>
          )}
        </span>
      )}
    </Wrapper>
    {error && (
      <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{error}</p>
    )}
    </div>
  )
})

// SWITCH GROUP (for settings panels)
export interface SwitchGroupProps {
  items: Array<{
    id: string
    label: string
    hint?: string
    checked: boolean
    name?: string
    value?: string
    required?: boolean
  }>
  onChange: (id: string, checked: boolean) => void
  disabled?: boolean
}

export function SwitchGroup({ items, onChange, disabled }: SwitchGroupProps) {
  const groupId = useId()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {items.map(item => (
        <div
          key={item.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem',
            backgroundColor: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)',
            gap: '1rem'
          }}
        >
          <label htmlFor={`${groupId}-${encodeURIComponent(item.id)}`} style={{ flex: 1, minWidth: 0, cursor: disabled ? 'default' : 'pointer' }}>
            <span id={`${groupId}-${encodeURIComponent(item.id)}-label`} style={{
              display: 'block', fontSize: '0.875rem',
              color: 'var(--text-primary)',
              fontWeight: 500
            }}>
              {item.label}
            </span>
            {item.hint && (
              <span id={`${groupId}-${encodeURIComponent(item.id)}-hint`} style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                display: 'block', marginTop: '0.125rem'
              }}>
                {item.hint}
              </span>
            )}
          </label>
          <Switch
            id={`${groupId}-${encodeURIComponent(item.id)}`}
            name={item.name}
            value={item.value}
            required={item.required}
            aria-labelledby={`${groupId}-${encodeURIComponent(item.id)}-label`}
            aria-describedby={item.hint ? `${groupId}-${encodeURIComponent(item.id)}-hint` : undefined}
            checked={item.checked}
            onCheckedChange={(checked) => onChange(item.id, checked)}
            disabled={disabled}
            size="sm"
          />
        </div>
      ))}
    </div>
  )
}
