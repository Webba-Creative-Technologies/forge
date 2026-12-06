import { forwardRef, type ChangeEvent, type OptgroupHTMLAttributes, type OptionHTMLAttributes, type SelectHTMLAttributes } from 'react'
import { ChevronDown16Regular } from '@fluentui/react-icons'
import '../styles/native-select.css'
import { SIZES, type ControlSize } from './Button'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useNativeReset } from '../hooks/useFieldControl'

export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: ControlSize | 'default'
  /** Set false for an intrinsic, content-sized selector. Defaults to true in the main Forge entry. */
  fullWidth?: boolean
  containerClassName?: string
  /** Native HTML size, for listboxes and visible rows in multiple mode. */
  visibleRows?: number
  onValueChange?: (value: string, event: ChangeEvent<HTMLSelectElement>) => void
  onValuesChange?: (values: string[], event: ChangeEvent<HTMLSelectElement>) => void
}

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect({
  size = 'md', fullWidth = true, containerClassName, dir, visibleRows, multiple, value, defaultValue, disabled, style, onChange, onValueChange,
  onValuesChange, ...props
}, ref) {
  const { element, attach } = useForwardedElement(ref)
  useNativeReset(element, control => {
    if (value === undefined) return
    if (multiple) {
      const selected = new Set(Array.isArray(value) ? value.map(String) : [String(value)])
      for (const option of Array.from(control.options)) option.selected = selected.has(option.value)
    } else {
      const options = Array.from(control.options)
      // React displays the first enabled option when a controlled value is absent.
      // Assigning the missing value directly would clear the displayed selection on reset.
      const selected = options.find(option => option.value === String(value)) ?? options.find(option => !option.disabled)
      if (selected) selected.selected = true
    }
  })
  const sizing = SIZES[size === 'default' ? 'sm' : size]
  const { width, minWidth, maxWidth, inlineSize, minInlineSize, maxInlineSize, ...selectStyle } = style ?? {}
  const listbox = multiple || (visibleRows ?? 0) > 1
  const invalid = props['aria-invalid'] && props['aria-invalid'] !== 'false'

  return <div className={containerClassName} dir={dir} data-slot="native-select-wrapper" data-size={size}
    data-disabled={disabled || undefined} data-listbox={listbox || undefined}
    style={{ width: width ?? (fullWidth ? '100%' : 'fit-content'), minWidth, maxWidth, inlineSize, minInlineSize, maxInlineSize }}>
    <select {...props} data-slot="native-select" data-size={size} dir={dir} ref={attach} multiple={multiple} size={visibleRows} value={value}
    defaultValue={value === undefined ? defaultValue : undefined} disabled={disabled} onChange={event => {
      const control = event.currentTarget
      if (multiple) onValuesChange?.(Array.from(control.selectedOptions, option => option.value), event)
      else onValueChange?.(control.value, event)
      onChange?.(event)
    }} style={{
      boxSizing: 'border-box', width: '100%', minWidth: 0, appearance: listbox ? undefined : 'none',
      height: listbox ? undefined : sizing.height,
      backgroundColor: 'var(--field-surface, var(--bg-secondary))', color: 'var(--text-primary)',
      border: `1px solid var(${invalid ? '--error-text' : '--border-color'})`,
      outlineColor: invalid ? 'var(--error-text)' : 'var(--focus-ring)', outlineOffset: 2,
      borderRadius: sizing.borderRadius, fontFamily: 'inherit', fontSize: size === 'default' ? '.875rem' : sizing.fontSize,
      paddingInlineStart: listbox ? 'var(--spacing-sm)' : '.625rem',
      paddingInlineEnd: listbox ? 'var(--spacing-sm)' : '2rem',
      cursor: disabled ? 'not-allowed' : undefined, ...selectStyle,
    }} />
    {!listbox && <ChevronDown16Regular aria-hidden="true" data-slot="native-select-icon" />}
  </div>
})

export const NativeSelectOption = forwardRef<HTMLOptionElement, OptionHTMLAttributes<HTMLOptionElement>>(function NativeSelectOption(props, ref) {
  return <option {...props} ref={ref} data-slot="native-select-option" />
})

export const NativeSelectOptGroup = forwardRef<HTMLOptGroupElement, OptgroupHTMLAttributes<HTMLOptGroupElement>>(function NativeSelectOptGroup(props, ref) {
  return <optgroup {...props} ref={ref} data-slot="native-select-optgroup" />
})
