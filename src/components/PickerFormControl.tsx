import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

interface PickerFormControlProps {
  options: { value: string; label: string; disabled?: boolean }[]
  value: string | string[]
  resetValue?: string | string[]
  name?: string
  form?: string
  disabled?: boolean
  required?: boolean
  onChange: (value: string | string[]) => void
  onReset?: () => void
  onInvalid: () => void
}

const nativeControlStyle: CSSProperties = {
  position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none', padding: 0, margin: 0
}

export function useExternalPickerLabel(control: RefObject<HTMLButtonElement | HTMLInputElement>, enabled: boolean) {
  const [name, setName] = useState<string>()
  useBrowserLayoutEffect(() => {
    const labels = enabled && control.current?.labels
    const text = labels ? Array.from(labels, label => label.textContent?.trim()).filter(Boolean).join(' ') : undefined
    const next = text || undefined
    if (name !== next) setName(next)
  })
  return name
}

export function PickerFormControl({ options, value, resetValue = value, name, form, disabled, required, onChange, onReset, onInvalid }: PickerFormControlProps) {
  const ref = useRef<HTMLSelectElement>(null)
  const latestReset = useRef(onReset)
  latestReset.current = onReset
  const multiple = Array.isArray(value)
  const values = multiple ? value : [value]
  const defaults = Array.isArray(resetValue) ? resetValue : [resetValue]
  const missing = [...new Set([...values, ...defaults])].filter(item => item && !options.some(option => option.value === item))

  useBrowserLayoutEffect(() => {
    if (!ref.current) return
    // Keep the native reset defaults in sync so FormData reflects a synchronous form.reset().
    const selectedValues = Array.isArray(value) ? value : [value]
    const defaultValues = Array.isArray(resetValue) ? resetValue : [resetValue]
    for (const option of ref.current.options) {
      const defaultSelected = defaultValues.includes(option.value)
      if (option.defaultSelected !== defaultSelected) option.defaultSelected = defaultSelected
    }
    for (const option of ref.current.options) {
      const selected = selectedValues.includes(option.value)
      if (option.selected !== selected) option.selected = selected
    }
  }, [name, options, required, resetValue, value])

  useEffect(() => {
    const select = ref.current
    const owner = select?.form
    if (!select || !owner) return
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !select?.isConnected) return
        latestReset.current?.()
      })
    }
    owner.addEventListener('reset', reset)
    return () => owner.removeEventListener('reset', reset)
  }, [form, name, required])

  if (!name && !required) return null

  return (
    <select
      ref={ref}
      tabIndex={-1}
      aria-hidden="true"
      style={nativeControlStyle}
      name={name}
      form={form}
      value={value}
      multiple={multiple}
      required={required}
      disabled={disabled}
      onChange={event => onChange(multiple ? Array.from(event.currentTarget.selectedOptions, option => option.value) : event.currentTarget.value)}
      onInvalid={event => { event.preventDefault(); onInvalid() }}
    >
      {!multiple && <option value="" />}
      {options.filter(option => option.value !== '').map(option => (
        <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>
      ))}
      {missing.map(item => <option key={item} value={item}>{item}</option>)}
    </select>
  )
}
