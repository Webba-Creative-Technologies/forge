import { forwardRef, useEffect, useId, useRef, useState, type AriaAttributes, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronDown16Regular, Search16Regular, Dismiss12Regular, Checkmark16Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { PickerFormControl, useExternalPickerLabel } from './PickerFormControl'

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
  group?: string
}

interface Choice extends ComboboxOption {
  create?: boolean
}

interface FieldProps extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'aria-required'> {
  options: ComboboxOption[]
  id?: string
  name?: string
  form?: string
  placeholder?: string
  label?: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  emptyMessage?: string
  /** Highlight the first enabled suggestion while filtering. Defaults to true. */
  autoHighlight?: boolean
}

export interface ComboboxProps extends FieldProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  searchPlaceholder?: string
  clearable?: boolean
  creatable?: boolean
  onCreate?: (value: string) => void
  renderOption?: (option: ComboboxOption, isSelected: boolean) => ReactNode
}

function useChoicePopup(open: boolean) {
  const anchor = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const position = useOverlayPosition(open, anchor, panel, 'bottom', 'start', 4, 0, 'anchor')
  const style: CSSProperties = {
    position: 'absolute', top: position.top + (anchor.current?.offsetTop ?? 0), left: position.left,
    width: '100%', display: open ? 'flex' : 'none', flexDirection: 'column', boxSizing: 'border-box',
    maxHeight: 'calc(100dvh - 16px)',
    backgroundColor: 'var(--bg-dropdown)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-dropdown)', zIndex: Z_INDEX.dropdown, overflow: 'hidden',
  }
  return { anchor, panel, style }
}
const buttonStyle: CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent',
  color: 'var(--text-muted)', border: 0, padding: 0, cursor: 'pointer', borderRadius: 'var(--radius-xs)'
}
const inputStyle: CSSProperties = {
  flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none',
  color: 'var(--text-primary)', fontSize: '0.875rem'
}
const labelStyle: CSSProperties = {
  display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '0.5rem'
}
const emptySelection: string[] = []

function inGroupOrder(choices: Choice[], source: ComboboxOption[]) {
  const groups = new Map<string, Choice[]>(source.map(choice => [choice.group ?? '', []]))
  for (const choice of choices) {
    const key = choice.group ?? ''
    const group = groups.get(key) ?? []
    group.push(choice)
    groups.set(key, group)
  }
  return Array.from(groups.values()).flat()
}

function useChoices(choices: Choice[], listId: string, active: boolean, autoHighlight: boolean) {
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const enabled = choices.flatMap((choice, index) => choice.disabled ? [] : [index])
  const current = highlighted !== null && enabled.includes(highlighted) ? highlighted : autoHighlight ? enabled[0] : undefined
  const activeId = current === undefined ? undefined : `${listId}-${current}`

  useEffect(() => {
    if (!active || !activeId) return
    const option = document.getElementById(activeId)
    const list = option?.closest<HTMLElement>('[role="listbox"]')
    if (!option || !list) return
    const bounds = list.getBoundingClientRect()
    const item = option.getBoundingClientRect()
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
    else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
  }, [active, activeId])

  return {
    current,
    activeId,
    highlight: setHighlighted,
    move(direction: 1 | -1) {
      if (!enabled.length) return
      const index = current === undefined ? (direction > 0 ? -1 : enabled.length) : enabled.indexOf(current)
      setHighlighted(enabled[Math.max(0, Math.min(enabled.length - 1, index + direction))])
    },
    edge(last: boolean) { setHighlighted((last ? enabled[enabled.length - 1] : enabled[0]) ?? null) }
  }
}

function useOutsideDismiss(open: boolean, ref: React.RefObject<HTMLElement>, close: () => void) {
  const latest = useRef(close)
  latest.current = close
  useEffect(() => {
    if (!open) return
    const owner = ref.current?.ownerDocument
    function handleOutside(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) latest.current()
    }
    owner?.addEventListener('pointerdown', handleOutside)
    return () => owner?.removeEventListener('pointerdown', handleOutside)
  }, [open, ref])
}

function FieldLabel({ label, id, target, required }: { label?: string; id: string; target: string; required?: boolean }) {
  return label ? (
    <label id={id} htmlFor={target} style={labelStyle}>
      {label}{required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
    </label>
  ) : null
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  return error || hint ? (
    <p id={id} style={{ color: error ? 'var(--error-text)' : 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
      {error || hint}
    </p>
  ) : null
}

interface OptionListProps {
  choices: Choice[]
  id: string
  open: boolean
  label: string
  labelledBy?: string
  active?: number
  selected: string[]
  multiple?: boolean
  message?: string
  onHighlight: (index: number) => void
  onSelect: (option: Choice) => void
  renderOption?: ComboboxProps['renderOption']
}

function OptionList({ choices, id, open, label, labelledBy, active, selected, multiple, message, onHighlight, onSelect, renderOption }: OptionListProps) {
  const groups = new Map<string, { choice: Choice; index: number }[]>()
  if (open) choices.forEach((choice, index) => {
    const group = choice.group ?? ''
    const entries = groups.get(group) ?? []
    entries.push({ choice, index })
    groups.set(group, entries)
  })

  return (
    <>
      <div id={id} role="listbox" aria-label={label} aria-labelledby={labelledBy} hidden={!open}
        aria-multiselectable={multiple || undefined} style={{ maxHeight: 280, overflowY: 'auto', padding: choices.length ? 6 : 0 }}>
        {Array.from(groups, ([group, entries]) => (
          <div key={group} role={group ? 'group' : 'presentation'} aria-label={group || undefined}>
            {group && <div aria-hidden="true" style={{ ...labelStyle, padding: '0.5rem 0.625rem', textTransform: 'uppercase', fontSize: '0.6875rem' }}>{group}</div>}
            {entries.map(({ choice, index }) => {
              const chosen = !choice.create && selected.includes(choice.value)
              return (
                <div
                  key={choice.create ? 'create' : choice.value}
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={chosen}
                  aria-disabled={choice.disabled || undefined}
                  onMouseDown={event => event.preventDefault()}
                  onMouseEnter={() => { if (!choice.disabled) onHighlight(index) }}
                  onClick={() => { if (!choice.disabled) onSelect(choice) }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.625rem', width: '100%',
                    boxSizing: 'border-box', padding: '0.5rem 0.625rem', borderRadius: 'var(--radius-sm)',
                    background: active === index ? 'var(--bg-tertiary)' : 'transparent',
                    color: choice.create ? 'var(--brand-primary)' : choice.disabled ? 'var(--text-muted)' : 'var(--text-primary)',
                    fontSize: '0.875rem', cursor: choice.disabled ? 'not-allowed' : 'pointer', opacity: choice.disabled ? 0.5 : 1
                  }}
                >
                  {renderOption && !choice.create ? renderOption(choice, chosen) : (
                    <>
                      {choice.icon && <span aria-hidden="true" style={{ display: 'flex', color: 'var(--text-muted)' }}>{choice.icon}</span>}
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{choice.label}</span>
                        {choice.description && <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{choice.description}</span>}
                      </span>
                      {chosen && <Checkmark16Regular aria-hidden="true" style={{ color: 'var(--brand-primary)' }} />}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      {message && open && <div role="status" style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{message}</div>}
    </>
  )
}

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox({
  options, value, defaultValue = '', onValueChange: onChange,
  id, name, form, label, hint, error,
  required, disabled = false, autoHighlight = true, placeholder = 'Select...', searchPlaceholder = 'Search...',
  emptyMessage = 'No results', clearable = false, creatable = false, onCreate, renderOption,
  'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, 'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid, 'aria-required': ariaRequired
}, forwardedRef) {
  const generatedId = useId()
  const fieldId = id ?? `forge-combobox-${generatedId}`
  const labelId = `${fieldId}-label`
  const searchId = `${fieldId}-search`
  const listId = `${fieldId}-listbox`
  const messageId = `${fieldId}-message`
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [isOpen, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [invalid, setInvalid] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const { element: trigger, attach } = useForwardedElement(forwardedRef)
  const input = useRef<HTMLInputElement>(null)
  const externalLabel = useExternalPickerLabel(trigger, !label && !ariaLabel && !ariaLabelledBy)
  const selected = value ?? internalValue
  const selectedOption = options.find(option => option.value === selected)
  const open = isOpen && !disabled
  const popup = useChoicePopup(open)
  const query = search.toLowerCase()
  const filtered = inGroupOrder(options.filter(option => option.label.toLowerCase().includes(query) || option.description?.toLowerCase().includes(query)), options)
  const choices = !filtered.length && creatable && search.trim()
    ? [{ value: search.trim(), label: `Create "${search.trim()}"`, create: true }, ...filtered]
    : filtered
  const navigation = useChoices(choices, listId, open, autoHighlight)
  const message = error || (invalid && !selected ? 'Please select an option.' : undefined)
  const describedBy = [ariaDescribedBy, message || hint ? messageId : undefined].filter(Boolean).join(' ') || undefined
  const labelledBy = ariaLabelledBy ?? (!ariaLabel && label ? labelId : undefined)
  const accessibleName = ariaLabel ?? label ?? externalLabel ?? placeholder
  const clear = clearable && Boolean(selected) && !disabled

  function close(restoreFocus = false) {
    setOpen(false)
    setSearch('')
    navigation.highlight(null)
    if (restoreFocus) trigger.current?.focus({ preventScroll: true })
  }
  useOutsideDismiss(open, container, () => close())
  useBrowserLayoutEffect(() => {
    if (!open) return
    input.current?.focus({ preventScroll: true })
    // WebKit may focus a label's button after dispatching its activation click.
    const frame = requestAnimationFrame(() => {
      if (trigger.current?.ownerDocument.activeElement === trigger.current) input.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open])

  function change(next: string) {
    if (value === undefined) setInternalValue(next)
    setInvalid(false)
    onChange?.(next)
  }
  function pick(choice: Choice) {
    if (choice.create) onCreate?.(choice.value)
    else change(choice.value)
    close(true)
  }
  function handleKey(event: KeyboardEvent<HTMLInputElement | HTMLButtonElement>) {
    if (event.nativeEvent.isComposing || event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      navigation.move(event.key === 'ArrowDown' ? 1 : -1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (navigation.current !== undefined) pick(choices[navigation.current])
    }
  }

  return (
    <div ref={container} style={{ position: 'relative' }} onKeyDown={event => {
      if (open && event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing) {
        event.preventDefault()
        close(true)
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
    }}>
      <FieldLabel label={label} id={labelId} target={fieldId} required={required} />
      <div ref={popup.anchor} style={{ position: 'relative' }}>
        <button
          ref={attach} id={fieldId} type="button" role={open ? undefined : 'combobox'} tabIndex={open ? -1 : undefined}
          aria-expanded={open} aria-controls={listId} aria-haspopup="listbox" aria-labelledby={labelledBy}
          aria-label={labelledBy ? undefined : accessibleName} aria-describedby={describedBy}
          aria-invalid={message ? true : ariaInvalid} aria-required={open ? undefined : required || ariaRequired}
          disabled={disabled} onClick={() => { if (open) close(true); else setOpen(true) }}
          onKeyDown={event => {
            if (open) {
              handleKey(event)
              return
            }
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              navigation.edge(event.key === 'ArrowUp')
              setOpen(true)
            }
          }}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', height: 36,
            padding: '0 .75rem', paddingInlineEnd: clear ? '2.25rem' : undefined, backgroundColor: 'var(--field-surface, var(--bg-secondary))',
            border: `1px solid ${message ? 'var(--error-text)' : 'var(--border-color)'}`,
            borderRadius: 'var(--radius-sm)', color: selected ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: '0.875rem', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1, textAlign: 'start',
            outlineColor: 'var(--focus-ring)', outlineOffset: 2
          }}
        >
          {selectedOption?.icon && <span aria-hidden="true" style={{ display: 'flex', color: 'var(--text-muted)' }}>{selectedOption.icon}</span>}
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedOption?.label || selected || placeholder}</span>
          <ChevronDown16Regular aria-hidden="true" style={{ color: 'var(--text-muted)', transform: open ? 'rotate(180deg)' : undefined }} />
        </button>
        {clear && (
          <button type="button" aria-label={`Clear ${label ?? 'selection'}`} style={{ ...buttonStyle, position: 'absolute', insetInlineEnd: 4, top: 4, width: 28, height: 28 }}
            onClick={() => { change(''); close(true) }}>
            <Dismiss12Regular aria-hidden="true" />
          </button>
        )}
      </div>
      <FieldMessage id={messageId} error={message} hint={hint} />
      <div ref={popup.panel} hidden={!open} style={popup.style}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 0.875rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <Search16Regular aria-hidden="true" style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={input} id={searchId} type="text" role="combobox" aria-expanded={open} aria-controls={listId}
            aria-autocomplete="list" aria-activedescendant={open ? navigation.activeId : undefined}
            aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : accessibleName}
            aria-invalid={message ? true : ariaInvalid} aria-required={required || ariaRequired} aria-describedby={describedBy}
            placeholder={searchPlaceholder} value={search} onKeyDown={handleKey}
            onChange={event => { setSearch(event.currentTarget.value); navigation.highlight(null) }} style={inputStyle}
          />
        </div>
        <OptionList choices={choices} id={listId} open={open} label={accessibleName} labelledBy={labelledBy}
          selected={[selected]} active={navigation.current} onHighlight={navigation.highlight} onSelect={pick}
          message={!choices.length ? emptyMessage : undefined} renderOption={renderOption} />
      </div>
      <PickerFormControl options={options} name={name} form={form} value={selected} resetValue={value ?? defaultValue} disabled={disabled} required={required}
        onChange={next => change(String(next))} onInvalid={() => { setInvalid(true); trigger.current?.focus() }}
        onReset={() => { if (value === undefined) setInternalValue(defaultValue); setInvalid(false); close() }} />
    </div>
  )
})

export interface MultiComboboxProps extends FieldProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  maxSelections?: number
}

export const MultiCombobox = forwardRef<HTMLInputElement, MultiComboboxProps>(function MultiCombobox({
  options, value, defaultValue = emptySelection, onValueChange: onChange,
  id, name, form, label, hint, error, required,
  placeholder = 'Select...', emptyMessage = 'No results', disabled = false, autoHighlight = true, maxSelections,
  'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, 'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid, 'aria-required': ariaRequired
}, forwardedRef) {
  const generatedId = useId()
  const fieldId = id ?? `forge-multi-combobox-${generatedId}`
  const labelId = `${fieldId}-label`
  const listId = `${fieldId}-listbox`
  const messageId = `${fieldId}-message`
  const selectionId = `${fieldId}-selection`
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [isOpen, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [invalid, setInvalid] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const { element: input, attach } = useForwardedElement(forwardedRef)
  const externalLabel = useExternalPickerLabel(input, !label && !ariaLabel && !ariaLabelledBy)
  const selected = value ?? internalValue
  const open = isOpen && !disabled
  const popup = useChoicePopup(open)
  const limitReached = Boolean(maxSelections && selected.length >= maxSelections)
  const choices = inGroupOrder(options.filter(option => !selected.includes(option.value) && option.label.toLowerCase().includes(search.toLowerCase())), options)
    .map(option => limitReached ? { ...option, disabled: true } : option)
  const selectedOptions = selected.map(item => options.find(option => option.value === item) ?? { value: item, label: item })
  const navigation = useChoices(choices, listId, open, autoHighlight)
  const message = error || (invalid && !selected.length ? 'Please select an option.' : undefined)
  const describedBy = [ariaDescribedBy, message || hint ? messageId : undefined, selected.length ? selectionId : undefined].filter(Boolean).join(' ') || undefined
  const labelledBy = ariaLabelledBy ?? (!ariaLabel && label ? labelId : undefined)
  const accessibleName = ariaLabel ?? label ?? externalLabel ?? placeholder

  function close() {
    setOpen(false)
    setSearch('')
    navigation.highlight(null)
  }
  useOutsideDismiss(open, container, close)

  function change(next: string[]) {
    if (value === undefined) setInternalValue(next)
    setInvalid(false)
    onChange?.(next)
  }
  function pick(option: Choice) {
    if (option.disabled || limitReached) return
    change([...selected, option.value])
    setSearch('')
    navigation.highlight(null)
    input.current?.focus()
  }
  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.defaultPrevented) return
    if (event.key === 'Backspace' && !search && selected.length) {
      event.preventDefault()
      change(selected.slice(0, -1))
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (open) navigation.move(event.key === 'ArrowDown' ? 1 : -1)
      else { navigation.edge(event.key === 'ArrowUp'); setOpen(true) }
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (navigation.current !== undefined) pick(choices[navigation.current])
    }
  }

  return (
    <div ref={container} style={{ position: 'relative' }} onKeyDown={event => {
      if (open && event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing) {
        event.preventDefault()
        close()
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
    }}>
      <FieldLabel label={label} id={labelId} target={fieldId} required={required} />
      <div ref={popup.anchor} style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.375rem', minHeight: 36, padding: '0.25rem 0.75rem',
        backgroundColor: 'var(--field-surface, var(--bg-secondary))', borderRadius: 'var(--radius-sm)', opacity: disabled ? 0.5 : 1,
        border: `1px solid ${message ? 'var(--error-text)' : 'var(--border-color)'}`
      }}>
        {selectedOptions.map(option => (
          <span key={option.value} className="animate-scaleIn" style={{
            display: 'inline-flex', alignItems: 'center', maxWidth: '100%', boxSizing: 'border-box', gap: '0.25rem', padding: '0.25rem 0.5rem',
            backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-xs)', fontSize: '0.8125rem', color: 'var(--text-primary)'
          }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{option.label}</span>
            <button type="button" disabled={disabled} aria-label={`Remove ${option.label}`} style={{ ...buttonStyle, flexShrink: 0, width: 20, height: 20 }}
              onClick={() => { change(selected.filter(item => item !== option.value)); input.current?.focus() }}>
              <Dismiss12Regular aria-hidden="true" style={{ fontSize: 10 }} />
            </button>
          </span>
        ))}
        <input
          ref={attach} id={fieldId} type="text" role="combobox" aria-expanded={open} aria-controls={listId}
          aria-autocomplete="list" aria-activedescendant={open ? navigation.activeId : undefined}
          aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : accessibleName}
          aria-invalid={message ? true : ariaInvalid} aria-required={required || ariaRequired} aria-describedby={describedBy}
          disabled={disabled} value={search} placeholder={selectedOptions.length ? '' : placeholder}
          onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={handleKey}
          onChange={event => { setSearch(event.currentTarget.value); navigation.highlight(null); setOpen(true) }}
          style={{ ...inputStyle, minWidth: 60, padding: '0.25rem' }}
        />
      </div>
      <FieldMessage id={messageId} error={message} hint={hint} />
      {selected.length > 0 && <span id={selectionId} hidden>Selected: {selectedOptions.map(option => option.label).join(', ')}</span>}
      <div ref={popup.panel} hidden={!open} style={popup.style}>
        <OptionList choices={choices} id={listId} open={open} label={accessibleName} labelledBy={labelledBy}
          selected={selected} multiple active={navigation.current} onHighlight={navigation.highlight} onSelect={pick}
          message={limitReached ? 'Maximum selections reached.' : !choices.length ? emptyMessage : undefined} />
      </div>
      <PickerFormControl options={options} name={name} form={form} value={selected} resetValue={value ?? defaultValue} disabled={disabled} required={required}
        onChange={next => change(Array.isArray(next) ? next : [next])} onInvalid={() => { setInvalid(true); input.current?.focus() }}
        onReset={() => { if (value === undefined) setInternalValue(defaultValue); setInvalid(false); close() }} />
    </div>
  )
})
