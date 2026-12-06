import '../styles/radio-group.css'
import { createContext, forwardRef, useContext, useRef, useState, type AriaAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { useIsMobile } from '../hooks/useResponsive'
import { useInteractionState } from '../hooks/useInteractionState'
import { mergeDescriptions, useFieldIds, useNativeChecked, useNativeReset } from '../hooks/useFieldControl'

// RADIO (with built-in hover/press animations)
export interface RadioProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'id' | 'form' | 'required' | 'defaultChecked' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'aria-required'> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  name?: string
  value?: string
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({
  checked,
  defaultChecked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  size = 'md',
  name,
  value,
  ...props
}, forwardedRef) {
  const { hovered, pressed, bind } = useInteractionState({ enabled: !disabled })
  const field = useFieldIds(props.id)
  const { attach, selected, control } = useNativeChecked(checked, defaultChecked, onCheckedChange, forwardedRef)

  const sizeMap = {
    xs: { dimension: 14, dot: 7 },
    sm: { dimension: 16, dot: 8 },
    md: { dimension: 20, dot: 10 },
    lg: { dimension: 24, dot: 12 },
    xl: { dimension: 28, dot: 14 }
  }
  const dimension = sizeMap[size].dimension
  const dotSize = sizeMap[size].dot

  return (
    <label
      htmlFor={field.id}
      {...bind}
      style={{
        display: 'flex',
        alignItems: description ? 'flex-start' : 'center',
        gap: '0.75rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }}
    >
      <span
        style={{
          position: 'relative',
          width: dimension,
          height: dimension,
          flexShrink: 0,
          marginTop: description ? 2 : 0
        }}
      >
        <input
          ref={attach}
          {...props}
          {...control}
          id={field.id}
          type="radio"
          name={name}
          value={value}
          disabled={disabled}
          aria-labelledby={props['aria-labelledby'] ?? (!props['aria-label'] && label ? field.labelId : undefined)}
          aria-describedby={mergeDescriptions(props['aria-describedby'], description ? field.hintId : undefined)}
          style={{
            position: 'absolute',
            opacity: 0,
            width: '100%',
            height: '100%',
            cursor: disabled ? 'not-allowed' : 'pointer',
            margin: 0
          }}
        />
        <span
          aria-hidden="true"
          data-slot="radio-indicator"
          style={{
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: dimension,
            height: dimension,
            pointerEvents: 'none',
            borderRadius: '50%',
            border: `2px solid ${selected || (hovered && !disabled) ? 'var(--text-primary)' : 'var(--border-control)'}`,
            backgroundColor: 'transparent',
            transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            transform: pressed && !disabled ? 'scale(0.85)' : hovered && !disabled ? 'scale(1.1)' : 'scale(1)',
            boxShadow: 'none'
          }}
        >
          <span
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              backgroundColor: 'var(--text-primary)',
              transform: selected ? 'scale(1)' : 'scale(0)',
              transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}
          />
        </span>
      </span>
      {(label || description) && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
          {label && (
            <span id={field.labelId} style={{
              fontSize: size === 'sm' ? '0.8125rem' : size === 'lg' ? '0.9375rem' : '0.875rem',
              fontWeight: 500,
              color: 'var(--text-primary)',
              transition: 'color 0.15s ease'
            }}>
              {label}
            </span>
          )}
          {description && (
            <span id={field.hintId} style={{
              fontSize: size === 'sm' ? '0.75rem' : size === 'lg' ? '0.875rem' : '0.8125rem',
              color: 'var(--text-muted)'
            }}>
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  )
})

// RADIO GROUP
interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

interface RadioGroupFields extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name: string
  form?: string
  required?: boolean
  disabled?: boolean
  label?: string
  hint?: string
  error?: string
}

function useRadioGroupValue(value: string | undefined, defaultValue: string | undefined, onValueChange: RadioGroupFields['onValueChange']) {
  const ref = useRef<HTMLFieldSetElement>(null)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  useNativeReset(ref, () => {
    if (value === undefined) setInternalValue(defaultValue ?? '')
  })
  return {
    ref,
    value: value ?? internalValue,
    select(next: string) {
      if (value === undefined) setInternalValue(next)
      onValueChange?.(next)
    }
  }
}

interface RadioGroupContextValue {
  name: string
  value: string
  disabled?: boolean
  required?: boolean
  form?: string
  select: (value: string) => void
}
const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)
export interface RadioGroupItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'value'> {
  value: string
}
export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(function RadioGroupItem({ value, disabled, onChange, ...props }, ref) {
  const group = useContext(RadioGroupContext)
  if (!group) throw new Error('RadioGroupItem requires a RadioGroup.')
  return <input {...props} type="radio" ref={ref} data-slot="radio-group-native-item" name={group.name}
    form={props.form ?? group.form} required={props.required ?? group.required} disabled={disabled || group.disabled}
    checked={group.value === value} value={value} onChange={event => { onChange?.(event); if (event.target.checked) group.select(value) }} />
})

export interface RadioGroupProps extends Omit<RadioGroupFields, 'name'> {
  name?: string
  options?: RadioOption[]
  children?: ReactNode
  dir?: 'ltr' | 'rtl'
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  options,
  children,
  name: suppliedName,
  form,
  required,
  disabled,
  label,
  hint,
  error,
  orientation = 'vertical',
  size = 'md',
  ...aria
}: RadioGroupProps) {
  const group = useRadioGroupValue(value, defaultValue, onValueChange)
  const field = useFieldIds()
  const name = suppliedName ?? field.id
  return (
    <fieldset role={options ? undefined : 'radiogroup'} ref={group.ref} form={form} disabled={disabled} {...aria}
      aria-describedby={mergeDescriptions(aria['aria-describedby'], hint ? field.hintId : undefined, error ? field.errorId : undefined)}
      aria-invalid={error ? true : aria['aria-invalid']}
      style={{ border: 'none', margin: 0, padding: 0, minInlineSize: 0 }}>
      {label && (
        <legend style={{
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '0.75rem'
        }}>
          {label}
        </legend>
      )}
      <div style={{
        display: 'flex',
        flexDirection: orientation === 'horizontal' ? 'row' : 'column',
        flexWrap: orientation === 'horizontal' ? 'wrap' : undefined,
        gap: orientation === 'horizontal' ? '1.5rem' : '0.75rem'
      }}>
        <RadioGroupContext.Provider value={{ name, value: group.value, select: group.select, disabled, required, form }}>{children}</RadioGroupContext.Provider>
        {options?.map(option => (
          <Radio
            key={option.value}
            name={name}
            form={form}
            required={required}
            value={option.value}
            checked={group.value === option.value}
            onCheckedChange={() => group.select(option.value)}
            label={option.label}
            description={option.description}
            disabled={disabled || option.disabled}
            size={size}
          />
        ))}
      </div>
      {hint && <p id={field.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{hint}</p>}
      {error && <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem' }}>{error}</p>}
    </fieldset>
  )
}

// RADIO CARD GROUP
interface RadioCardOption {
  value: string
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
}

export interface RadioCardGroupProps extends RadioGroupFields {
  options: RadioCardOption[]
  columns?: 1 | 2 | 3 | 4
}

// Radio Card Item with built-in animations
function RadioCardItem({
  option,
  isSelected,
  name,
  form,
  required,
  disabled,
  onChange
}: {
  option: RadioCardOption
  isSelected: boolean
  name: string
  form?: string
  required?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const { hovered, pressed, bind } = useInteractionState({ enabled: !disabled })
  const field = useFieldIds()
  const { ref, control } = useNativeChecked(isSelected, undefined, () => onChange(option.value))

  return (
    <label
      data-slot="radio-choice-card"
      htmlFor={field.id}
      {...bind}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        padding: '1rem',
        backgroundColor: isSelected
          ? 'var(--bg-tertiary)'
          : hovered && !disabled
            ? 'var(--bg-tertiary)'
            : 'var(--bg-secondary)',
        border: `2px solid ${isSelected ? 'var(--text-primary)' : 'var(--border-control)'}`,
        borderRadius: 'var(--radius-lg)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: pressed && !disabled ? 'scale(0.98)' : 'scale(1)',
        boxShadow: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }}
    >
      <input
        ref={ref}
        {...control}
        id={field.id}
        type="radio"
        name={name}
        form={form}
        required={required}
        value={option.value}
        disabled={disabled}
        aria-labelledby={field.labelId}
        aria-describedby={option.description ? field.hintId : undefined}
        style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
      />
      <div data-slot="radio-card-heading" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {option.icon && (
          <span aria-hidden="true" style={{
            display: 'flex',
            color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
            transition: 'all 0.15s ease',
            transform: hovered && !disabled ? 'scale(1.1)' : 'scale(1)'
          }}>
            {option.icon}
          </span>
        )}
        <span id={field.labelId} style={{
          fontSize: '0.875rem',
          fontWeight: 500,
          color: 'var(--text-primary)'
        }}>
          {option.label}
        </span>
      </div>
      {option.description && (
        <span id={field.hintId} style={{
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
          lineHeight: 1.4
        }}>
          {option.description}
        </span>
      )}
    </label>
  )
}

export function RadioCardGroup({
  value,
  defaultValue,
  onValueChange,
  options,
  name,
  form,
  required,
  disabled,
  label,
  hint,
  error,
  columns = 2,
  ...aria
}: RadioCardGroupProps) {
  const isMobile = useIsMobile()
  const responsiveColumns = isMobile ? 1 : columns
  const group = useRadioGroupValue(value, defaultValue, onValueChange)
  const field = useFieldIds()

  return (
    <fieldset ref={group.ref} form={form} disabled={disabled} {...aria}
      aria-describedby={mergeDescriptions(aria['aria-describedby'], hint ? field.hintId : undefined, error ? field.errorId : undefined)}
      aria-invalid={error ? true : aria['aria-invalid']}
      style={{ border: 'none', margin: 0, padding: 0, minInlineSize: 0 }}>
      {label && (
        <legend style={{
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '0.75rem'
        }}>
          {label}
        </legend>
      )}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${responsiveColumns}, minmax(0, 1fr))`,
        gap: '0.75rem'
      }}>
        {options.map(option => (
          <RadioCardItem
            key={option.value}
            option={option}
            isSelected={group.value === option.value}
            name={name}
            form={form}
            required={required}
            disabled={disabled || option.disabled}
            onChange={group.select}
          />
        ))}
      </div>
      {hint && <p id={field.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{hint}</p>}
      {error && <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem' }}>{error}</p>}
    </fieldset>
  )
}
