import React, { CSSProperties, InputHTMLAttributes, TextareaHTMLAttributes, ReactNode, useState, useRef, useEffect, forwardRef } from 'react'
import { Search20Regular, Dismiss20Regular, ChevronDown16Regular, Checkmark16Regular, Checkmark12Regular, Subtract12Regular } from '@fluentui/react-icons'
import { ExpressiveCheckboxGlyph, type CheckboxAnimation } from '../primitives/checkboxGlyph'
import { SIZES } from './Button'
import { PickerFormControl } from './PickerFormControl'
import '../styles/select.css'
import '../styles/input-control.css'
import '../styles/textarea.css'
import { Z_INDEX } from '../constants'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { mergeDescriptions, useFieldIds, useNativeChecked, useNativeReset } from '../hooks/useFieldControl'

// BASE STYLES
export const inputStyle: CSSProperties = {
  width: '100%',
  height: SIZES.md.height,
  padding: SIZES.md.padding,
  backgroundColor: 'var(--field-surface, var(--bg-secondary))',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-primary)',
  fontSize: SIZES.md.fontSize,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.15s ease'
}

export const textareaStyle: CSSProperties = {
  width: '100%',
  padding: '0.75rem',
  backgroundColor: 'var(--field-surface, var(--bg-secondary))',
  border: '1px solid var(--border-color)',
  borderRadius: 'min(var(--radius-sm), 12px)',
  color: 'var(--text-primary)',
  fontSize: SIZES.md.fontSize,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  resize: 'vertical',
  minHeight: 80,
  outline: 'none',
  transition: 'border-color 0.15s ease'
}

export const labelStyle: CSSProperties = {
  display: 'block',
  marginBottom: '0.5rem',
  fontSize: '0.8rem',
  fontWeight: 500,
  color: 'var(--text-secondary)'
}

// INPUT
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  label?: string
  error?: string
  hint?: string
  icon?: ReactNode
  rightIcon?: ReactNode
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  clearable?: boolean
  showCount?: boolean
  onValueChange?: (value: string) => void
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({
  label,
  error,
  hint,
  icon,
  rightIcon,
  size = 'md',
  clearable,
  showCount,
  required,
  disabled,
  onValueChange: onChange,
  maxLength,
  value,
  defaultValue,
  id,
  className,
  style,
  ...props
}, ref) {
  const s = SIZES[size]
  const field = useFieldIds(id)
  const { element: inputRef, attach } = useForwardedElement(ref)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const currentValue = value ?? internalValue
  const canClear = clearable && currentValue !== '' && !disabled && !props.readOnly
  const hasRightContent = rightIcon || canClear
  const countId = showCount && maxLength !== undefined ? `${field.id}-count` : undefined
  const describedBy = mergeDescriptions(props['aria-describedby'], error ? field.errorId : hint ? field.hintId : undefined, countId)

  useNativeReset(inputRef, control => {
    if (value === undefined) setInternalValue(control.value)
  })

  function clearValue() {
    if (value === undefined && inputRef.current) {
      inputRef.current.value = ''
      setInternalValue('')
    }
    onChange?.('')
    inputRef.current?.focus()
  }

  return (
    <div className={className} data-slot="input-field" style={{ minWidth: 0, ...style }}>
      {label && (
        <label htmlFor={field.id} style={labelStyle}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && (
          <div aria-hidden="true" style={{
            position: 'absolute',
            insetInlineStart: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
            height: s.height
          }}>
            {icon}
          </div>
        )}
        <input
          ref={attach}
          {...props}
          data-slot="input"
          id={field.id}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          maxLength={maxLength}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={describedBy}
          onChange={event => {
            const next = event.currentTarget.value
            if (value === undefined) setInternalValue(next)
            onChange?.(next)
          }}
          style={{
            ...inputStyle,
            height: s.height,
            padding: s.padding,
            fontSize: s.fontSize,
            borderRadius: s.borderRadius,
            ...(icon && { paddingInlineStart: '2.5rem' }),
            ...(hasRightContent && { paddingInlineEnd: canClear && rightIcon ? '4rem' : '2.5rem' }),
            borderColor: error || props['aria-invalid'] === true || props['aria-invalid'] === 'true' ? 'var(--error-text)' : 'var(--border-color)',
            outline: undefined,
            opacity: disabled ? 0.5 : 1
          }}
        />
        {hasRightContent && (
          <div style={{
            position: 'absolute',
            insetInlineEnd: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            height: s.height
          }}>
            {canClear && (
              <button
                type="button"
                aria-label="Clear input"
                onClick={clearValue}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 18,
                  height: 18,
                  padding: 0,
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '50%',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                <Dismiss20Regular style={{ fontSize: 12 }} />
              </button>
            )}
            {rightIcon && (
              <span aria-hidden="true" style={{ display: 'flex', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                {rightIcon}
              </span>
            )}
          </div>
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
      {countId && (
        <p id={countId} style={{
          color: 'var(--text-muted)',
          fontSize: '0.7rem',
          marginTop: '0.25rem',
          textAlign: 'end'
        }}>
          {String(currentValue).length}/{maxLength}
        </p>
      )}
    </div>
  )
})

// TEXTAREA
export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label?: string
  error?: string
  hint?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  autoResize?: boolean
  showCount?: boolean
  onValueChange?: (value: string) => void
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({
  label,
  error,
  hint,
  size = 'md',
  autoResize,
  showCount,
  required,
  disabled,
  rows = 4,
  maxLength,
  value,
  defaultValue,
  id,
  onValueChange: onChange,
  className,
  style,
  ...props
}, ref) {
  const { element: internalRef, attach } = useForwardedElement(ref)
  const s = SIZES[size]
  const field = useFieldIds(id)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const currentValue = value ?? internalValue

  const countId = showCount && maxLength !== undefined ? `${field.id}-count` : undefined
  useBrowserLayoutEffect(() => {
    const element = internalRef.current
    if (!autoResize || !element) return
    function fitContent(control: HTMLTextAreaElement) {
      control.style.height = ''
      const borders = control.offsetHeight - control.clientHeight
      control.style.height = `${control.scrollHeight + borders}px`
    }
    fitContent(element)
    let lastWidth = element.clientWidth
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === lastWidth) return
      lastWidth = element.clientWidth
      fitContent(element)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      element.style.height = ''
    }
  }, [autoResize, currentValue, rows, size])

  useNativeReset(internalRef, control => {
    if (value === undefined) setInternalValue(control.value)
  })

  return (
    <div className={className} style={style}>
      {label && (
        <label htmlFor={field.id} style={labelStyle}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
        </label>
      )}
      <textarea
        ref={attach}
        {...props}
        data-forge-part="textarea-control"
        id={field.id}
        rows={rows}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={mergeDescriptions(props['aria-describedby'], error ? field.errorId : hint ? field.hintId : undefined, countId)}
        onChange={event => {
          const next = event.currentTarget.value
          if (value === undefined) setInternalValue(next)
          onChange?.(next)
        }}
        style={{
          fontSize: s.fontSize,
          resize: autoResize ? 'none' : undefined,
          overflow: autoResize ? 'hidden' : undefined
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div>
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
        {countId && (
          <p id={countId} style={{
            color: 'var(--text-muted)',
            fontSize: '0.7rem',
            marginTop: '0.25rem',
            flexShrink: 0
          }}>
            {String(currentValue).length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  )
})

// SELECT (Custom dropdown)
interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name' | 'form' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'aria-required'> {
  label?: string
  value?: string
  defaultValue?: string
  options: (string | SelectOption)[]
  placeholder?: string
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
  error?: string
  hint?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Visual treatment of the trigger. The options menu keeps its filled surface. */
  variant?: 'default' | 'ghost'
  searchable?: boolean
  clearable?: boolean
  className?: string
  style?: CSSProperties
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select({
  label,
  value,
  defaultValue,
  options,
  placeholder = 'Select...',
  required,
  disabled,
  onValueChange: onChange,
  error,
  hint,
  size = 'md',
  variant = 'default',
  searchable,
  clearable,
  className,
  style,
  ...props
}, forwardedRef) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [flipUp, setFlipUp] = useState(false)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const [validationError, setValidationError] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const { element: triggerRef, attach } = useForwardedElement(forwardedRef)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const nestedInPopover = open && !!triggerRef.current?.closest('[data-slot="popover-content"]')
  const menuPosition = useOverlayPosition(nestedInPopover, triggerRef, menuRef, 'bottom', 'start', 4)
  const s = SIZES[size]
  const field = useFieldIds(props.id)
  const listId = `${field.id}-options`
  const currentValue = value ?? internalValue
  const feedback = error || (required && !currentValue ? validationError : '')
  const description = mergeDescriptions(props['aria-describedby'], feedback ? field.errorId : hint ? field.hintId : undefined)

  const normalizedOptions = options.map(opt =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  )

  const filteredOptions = searchable && search
    ? normalizedOptions.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : normalizedOptions

  const selected = normalizedOptions.find(option => option.value === currentValue)
  const activeOption = open && filteredOptions[highlightedIndex] ? `${listId}-${highlightedIndex}` : undefined

  function selectOption(nextValue: string) {
    if (value === undefined) setInternalValue(nextValue)
    setValidationError('')
    onChange?.(nextValue)
    setOpen(false)
    setSearch('')
    triggerRef.current?.focus()
  }

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (open && searchable) {
      const timer = setTimeout(() => searchRef.current?.focus(), 0)
      return () => clearTimeout(timer)
    }
    if (!open) { setSearch(''); setHighlightedIndex(-1) }
  }, [open, searchable])

  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const list = listRef.current
      const option = list.children[highlightedIndex]
      if (!option) return
      const bounds = list.getBoundingClientRect()
      const item = option.getBoundingClientRect()
      if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
      else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
    }
  }, [highlightedIndex])

  const handleOpen = () => {
    if (disabled) return
    if (!open && triggerRef.current) {
      triggerRef.current.focus({ preventScroll: true })
      const rect = triggerRef.current.getBoundingClientRect()
      setFlipUp(window.innerHeight - rect.bottom < 280)
      setHighlightedIndex(Math.max(0, normalizedOptions.findIndex(option => option.value === currentValue)))
    }
    setOpen(!open)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing) return
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        handleOpen()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev => prev < filteredOptions.length - 1 ? prev + 1 : 0)
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : filteredOptions.length - 1)
        break
      case 'Enter':
      case ' ':
        if (e.key === ' ' && e.target === searchRef.current) break
        e.preventDefault()
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          selectOption(filteredOptions[highlightedIndex].value)
        }
        break
      case 'Escape':
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        setSearch('')
        triggerRef.current?.focus()
        break
      case 'Tab':
        setOpen(false)
        triggerRef.current?.focus()
        break
      case 'Home':
      case 'End':
        if (e.target === searchRef.current) break
        e.preventDefault()
        setHighlightedIndex(e.key === 'Home' ? 0 : filteredOptions.length - 1)
        break
    }
  }

  return (
    <div ref={ref} className={className} style={style}>
      {label && (
        <label id={field.labelId} htmlFor={field.id} style={labelStyle}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative' }}>
        <PickerFormControl
          options={normalizedOptions}
          name={props.name}
          form={props.form}
          value={currentValue}
          resetValue={value ?? defaultValue ?? ''}
          required={required}
          disabled={disabled}
          onChange={next => selectOption(String(next))}
          onInvalid={() => {
            setValidationError('Please select an option.')
            triggerRef.current?.focus()
          }}
          onReset={() => {
            if (value === undefined) setInternalValue(defaultValue ?? '')
            setValidationError('')
            setOpen(false)
          }}
        />
        <button
          ref={attach}
          id={field.id}
          type="button"
          data-slot="select-trigger"
          data-size={size}
          data-variant={variant}
          role={searchable ? undefined : 'combobox'}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={searchable ? undefined : activeOption}
          aria-label={props['aria-label']}
          aria-labelledby={props['aria-labelledby'] ?? (!props['aria-label'] && label ? field.labelId : undefined)}
          aria-describedby={description}
          aria-invalid={feedback ? true : props['aria-invalid']}
          aria-required={!searchable ? required || props['aria-required'] : undefined}
          onClick={handleOpen}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            height: size === 'sm' ? undefined : s.height,
            padding: size === 'sm' ? undefined : '0 0.75rem',
            paddingInlineEnd: clearable && currentValue ? '2.5rem' : undefined,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: size === 'sm' ? undefined : '0.75rem',
            backgroundColor: variant === 'ghost' ? undefined : 'var(--field-surface, var(--bg-secondary))',
            borderColor: feedback ? 'var(--error-text)' : undefined,
            outlineColor: 'var(--focus-ring)',
            outlineOffset: 2,
            borderRadius: s.borderRadius,
            color: selected ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: size === 'sm' ? undefined : s.fontSize,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            transition: 'border-color 0.15s ease',
            boxSizing: 'border-box'
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {selected?.label || placeholder}
          </span>
          <ChevronDown16Regular style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease',
            color: 'var(--text-muted)',
            flexShrink: 0
          }} />
        </button>

        {clearable && currentValue && !disabled && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => selectOption('')}
            style={{
              position: 'absolute',
              insetInlineEnd: '2rem',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 18,
              height: 18,
              padding: 0,
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '50%',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <Dismiss20Regular style={{ fontSize: 12 }} />
          </button>
        )}

        {open && (
          <div ref={menuRef} style={{
            ...(nestedInPopover ? {
              position: 'fixed', top: menuPosition.top, left: menuPosition.left,
              width: menuPosition.anchorWidth, boxSizing: 'border-box', visibility: menuPosition.ready ? 'visible' : 'hidden',
            } : {
              position: 'absolute', left: 0, right: 0,
              ...(flipUp ? { bottom: '100%', marginBottom: 4 } : { top: '100%', marginTop: 4 }),
            }),
            backgroundColor: 'var(--bg-dropdown)',
            borderRadius: 8,
            boxShadow: 'var(--shadow-dropdown)',
            zIndex: Z_INDEX.dropdown,
            padding: 6,
            animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)'
          }}>
            {searchable && (
              <div style={{ padding: '0 6px 6px' }}>
                <input
                  ref={searchRef}
                  type="text"
                  role="combobox"
                  aria-label="Search options"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={activeOption}
                  aria-autocomplete="list"
                  onKeyDown={handleKeyDown}
                  value={search}
                  onChange={e => { setSearch(e.target.value); setHighlightedIndex(0) }}
                  placeholder="Search..."
                  style={{
                    width: '100%',
                    height: 32,
                    padding: '0 0.5rem',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8125rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.currentTarget.style.outline = 'var(--forge-focus-outline, 2px solid var(--focus-ring))'}
                  onBlur={e => e.currentTarget.style.outline = 'none'}
                />
              </div>
            )}
            <div ref={listRef} id={listId} role="listbox" aria-label={label || 'Options'} style={{ maxHeight: 200, overflowY: 'auto' }}>
              {filteredOptions.length === 0 ? (
                <div role="status" style={{
                  padding: '0.5rem 0.75rem',
                  color: 'var(--text-muted)',
                  fontSize: '0.8125rem',
                  textAlign: 'center'
                }}>
                  No results
                </div>
              ) : (
                filteredOptions.map((opt, index) => {
                  const isSelected = opt.value === currentValue
                  const isHighlighted = index === highlightedIndex
                  return (
                    <button
                      key={opt.value}
                      id={`${listId}-${index}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      onClick={() => selectOption(opt.value)}
                      className={!isSelected && !isHighlighted ? 'interactive-row' : undefined}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        width: '100%',
                        padding: '0.5rem 0.75rem',
                        backgroundColor: isSelected
                          ? 'var(--bg-active)'
                          : isHighlighted
                            ? 'var(--bg-hover)'
                            : 'transparent',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-primary)',
                        fontSize: '0.875rem',
                        cursor: 'pointer',
                        textAlign: 'start'
                      }}
                    >
                      <span style={{ flex: 1 }}>{opt.label}</span>
                      {isSelected && <Checkmark16Regular style={{ flexShrink: 0 }} />}
                    </button>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {feedback && (
        <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {feedback}
        </p>
      )}
      {hint && !feedback && (
        <p id={field.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {hint}
        </p>
      )}
    </div>
  )
})

// SEARCH INPUT
export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: 'sm' | 'md'
  autoFocus?: boolean
  onKeyDown?: (e: React.KeyboardEvent) => void
  className?: string
  style?: CSSProperties
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput({
  value,
  defaultValue,
  onValueChange: onChange,
  placeholder = 'Search...',
  size = 'md',
  autoFocus,
  onKeyDown,
  className,
  style,
  ...props
}, forwardedRef) {
  const sizeConfig = size === 'sm' ? SIZES.sm : SIZES.md
  const iconSize = size === 'sm' ? 14 : 16
  const { element: ref, attach } = useForwardedElement(forwardedRef)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const canClear = Boolean(value ?? internalValue) && !props.disabled && !props.readOnly
  useNativeReset(ref, control => {
    if (value === undefined) setInternalValue(control.value)
  })

  return (
    <div className={className} style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      ...style
    }}>
      <Search20Regular style={{
        position: 'absolute',
        insetInlineStart: size === 'sm' ? 10 : 12,
        color: 'var(--text-muted)',
        fontSize: iconSize,
        pointerEvents: 'none'
      }} />
      <input
        ref={attach}
        {...props}
        type="text"
        role="searchbox"
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        aria-label={props['aria-label'] ?? (!props['aria-labelledby'] && !props.id ? placeholder : undefined)}
        onChange={event => {
          const next = event.currentTarget.value
          if (value === undefined) setInternalValue(next)
          onChange?.(next)
        }}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        style={{
          width: '100%',
          height: sizeConfig.height,
          padding: sizeConfig.padding,
          paddingInlineStart: size === 'sm' ? '2rem' : '2.5rem',
          paddingInlineEnd: canClear ? '2.25rem' : undefined,
          backgroundColor: 'var(--field-surface, var(--bg-secondary))',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-primary)',
          fontSize: sizeConfig.fontSize,
          outline: 'none',
          outlineOffset: 2,
          transition: 'border-color 0.15s ease',
          boxSizing: 'border-box'
        }}
        onFocus={event => {
          event.currentTarget.style.outline = 'var(--forge-focus-outline, 2px solid var(--focus-ring))'
          props.onFocus?.(event)
        }}
        onBlur={event => {
          event.currentTarget.style.outline = 'none'
          props.onBlur?.(event)
        }}
      />
      {canClear && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            if (value === undefined && ref.current) {
              ref.current.value = ''
              setInternalValue('')
            }
            onChange?.('')
            ref.current?.focus()
          }}
          className="interactive-icon"
          style={{
            position: 'absolute',
            insetInlineEnd: 8,
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: 4,
            color: 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          <Dismiss20Regular style={{ fontSize: 12 }} />
        </button>
      )}
    </div>
  )
})

// CHECKBOX
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'onChange' | 'children'> {
  /** Draw the selected mark with a slight rebound. @default 'default' */
  animation?: CheckboxAnimation
  label?: ReactNode
  variant?: 'plain' | 'card'
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  indeterminate?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  hint?: string
  error?: string
  className?: string
  style?: CSSProperties
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({
  label,
  variant = 'plain',
  animation = 'default',
  checked,
  defaultChecked,
  onCheckedChange: onChange,
  disabled,
  indeterminate,
  readOnly,
  size = 'md',
  hint,
  error,
  className,
  style,
  ...props
}, forwardedRef) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const field = useFieldIds(props.id)
  const { ref, attach, selected, control } = useNativeChecked(checked, defaultChecked, onChange, forwardedRef)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate)
  }, [ref, indeterminate, selected])

  const sizeStyles = {
    xs: { box: 14, icon: 9,  gap: '0.3125rem', fontSize: '0.75rem' },
    sm: { box: 16, icon: 10, gap: '0.375rem',  fontSize: '0.8rem' },
    md: { box: 20, icon: 12, gap: '0.5rem',    fontSize: '0.875rem' },
    lg: { box: 24, icon: 14, gap: '0.625rem',  fontSize: '0.9375rem' },
    xl: { box: 28, icon: 16, gap: '0.75rem',   fontSize: '1rem' }
  }

  const s = sizeStyles[size]
  const isActive = selected || indeterminate
  const invalid = !!error || (!!props['aria-invalid'] && props['aria-invalid'] !== 'false')

  return (
    <div className={className} style={style}>
    <label
      htmlFor={field.id}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: hint ? 'flex-start' : 'center',
        ...(variant === 'card' && { padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)', backgroundColor: 'var(--field-surface, var(--bg-secondary))' }),
        gap: s.gap,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Hidden native input for accessibility */}
      <input
        ref={attach}
        {...props}
        {...control}
        id={field.id}
        type="checkbox"
        disabled={disabled}
        readOnly={readOnly}
        aria-readonly={readOnly || props['aria-readonly']}
        aria-checked={indeterminate ? 'mixed' : undefined}
        aria-labelledby={props['aria-labelledby'] ?? (!props['aria-label'] && label ? field.labelId : undefined)}
        aria-describedby={mergeDescriptions(props['aria-describedby'], hint ? field.hintId : undefined, error ? field.errorId : undefined)}
        aria-invalid={error ? true : props['aria-invalid']}
        onChange={event => {
          if (!readOnly) control.onChange(event)
          event.currentTarget.indeterminate = Boolean(indeterminate)
        }}
        onClick={event => {
          if (readOnly) event.preventDefault()
          props.onClick?.(event)
        }}
        onFocus={event => { setFocused(true); props.onFocus?.(event) }}
        onBlur={event => { setFocused(false); props.onBlur?.(event) }}
        style={{
          position: 'absolute',
          opacity: 0,
          width: s.box,
          height: s.box,
          margin: 0,
          insetInlineStart: variant === 'card' ? 'var(--spacing-md)' : 0,
          cursor: 'inherit'
        }}
      />

      {/* Custom checkbox box */}
      <span
        aria-hidden="true"
        data-animation={animation}
        data-selected={selected || undefined}
        data-indeterminate={indeterminate || undefined}
        data-disabled={disabled || undefined}
        className={isActive ? 'checkbox-active' : ''}
        style={{
          width: s.box,
          height: s.box,
          minWidth: s.box,
          outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined,
          outlineOffset: focused ? 2 : undefined,
          borderRadius: 'var(--radius-xs)',
          boxSizing: 'border-box',
          border: invalid ? '2px solid var(--error-text)' : isActive
            ? 'none'
            : `2px solid ${hovered && !disabled ? 'var(--text-primary)' : 'var(--border-control)'}`,
          backgroundColor: isActive ? 'var(--text-primary)' : 'transparent',
          color: 'var(--bg-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background-color 0.15s, border-color 0.15s',
          boxShadow: 'none'
        }}
      >
        {animation === 'expressive' ? <ExpressiveCheckboxGlyph size={s.icon} /> : isActive && (
          <span
            style={{
              color: 'var(--bg-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'var(--forge-motion-animation, checkmarkBounce 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275))'
            }}
          >
            {indeterminate ? (
              <Subtract12Regular style={{ fontSize: s.icon }} />
            ) : (
              <Checkmark12Regular style={{ fontSize: s.icon }} />
            )}
          </span>
        )}
      </span>

      {/* Label and hint */}
      {(label || hint) && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
          {label && (
            <span id={field.labelId} style={{
              fontSize: s.fontSize,
              color: 'var(--text-primary)',
              lineHeight: 1.3,
              transition: 'color 0.15s ease'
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
    </label>
    {error && (
      <p id={field.errorId} role="alert" style={{ color: 'var(--error-text)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{error}</p>
    )}
    </div>
  )
})
