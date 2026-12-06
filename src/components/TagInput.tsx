import { forwardRef, useEffect, useState, useRef, KeyboardEvent } from 'react'
import { Dismiss12Regular } from '@fluentui/react-icons'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'

// TAG INPUT
export interface TagInputProps {
  /** Current tag list. Pass onValueChange to make a controlled list editable. */
  value?: string[]
  /** Initial tags for an uncontrolled field, restored by native form reset. */
  defaultValue?: string[]
  /** Called with the entire tag list after a tag is added or removed. */
  onValueChange?: (value: string[]) => void
  id?: string
  name?: string
  form?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
  placeholder?: string
  label?: string
  hint?: string
  error?: string
  /** Require at least one tag during native form validation. */
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Stop accepting tags when this count is reached. */
  maxTags?: number
  /** Allow the same tag to appear more than once. */
  allowDuplicates?: boolean
  /** Return true to accept a tag, false to reject it, or a string to show a validation message. */
  validateTag?: (tag: string) => boolean | string
  /** Normalize a candidate before adding it. */
  transformTag?: (tag: string) => string
  /** Delimiter used to commit or split entered tags. */
  separator?: string | RegExp
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'default' | 'pills'
  className?: string
  style?: React.CSSProperties
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput({
  value: controlledValue,
  defaultValue = [],
  onValueChange: onChange,
  id, name, form,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  placeholder = 'Add...',
  label,
  hint,
  error,
  required,
  disabled,
  readOnly: isReadOnly,
  maxTags,
  allowDuplicates = false,
  validateTag,
  transformTag,
  separator,
  size = 'md',
  variant = 'default',
  className,
  style
}, forwardedRef) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const value = controlledValue ?? uncontrolledValue
  const readOnly = isReadOnly || (controlledValue !== undefined && !onChange)
  const canAdd = !readOnly && (maxTags === undefined || value.length < maxTags)
  const [inputValue, setInputValue] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const { element: inputRef, attach } = useForwardedElement(forwardedRef)
  const resetRef = useRef<HTMLInputElement>(null)
  const fieldIds = useFieldIds(id)
  useNativeReset(resetRef, () => {
    if (controlledValue === undefined) setUncontrolledValue(defaultValue)
    setInputValue('')
    setLocalError(null)
  })
  useEffect(() => {
    inputRef.current?.setCustomValidity(required && value.length === 0 ? 'Add at least one tag.' : '')
  }, [required, value.length])

  const sizeStyles = {
    xs: { fontSize: '0.7rem',    padding: '0.125rem 0.375rem', tagPadding: '0.0625rem 0.25rem', gap: 3 },
    sm: { fontSize: '0.75rem',   padding: '0.25rem 0.5rem',    tagPadding: '0.125rem 0.375rem', gap: 4 },
    md: { fontSize: '0.8125rem', padding: '0.5rem 0.75rem',    tagPadding: '0.25rem 0.5rem',    gap: 6 },
    lg: { fontSize: '0.875rem',  padding: '0.625rem 1rem',     tagPadding: '0.375rem 0.625rem', gap: 8 },
    xl: { fontSize: '0.9375rem', padding: '0.75rem 1.25rem',   tagPadding: '0.5rem 0.75rem',    gap: 10 }
  }

  const styles = sizeStyles[size]
  const displayError = error || localError
  const feedbackId = displayError ? fieldIds.errorId : hint ? fieldIds.hintId : undefined

  function updateTags(tags: string[]) {
    if (controlledValue === undefined) setUncontrolledValue(tags)
    onChange?.(tags)
  }

  function addTags(tags: string[]) {
    if (disabled || readOnly) return
    const next = [...value]
    let lastError: string | null = null
    for (const tag of tags) {
      const trimmed = tag.trim()
      if (!trimmed) continue
      const transformed = transformTag ? transformTag(trimmed) : trimmed
      if (!transformed) continue
      if (maxTags !== undefined && next.length >= maxTags) {
        lastError = `Maximum ${maxTags} tags`
        break
      }
      if (!allowDuplicates && next.includes(transformed)) {
        lastError = 'Tag already added.'
        continue
      }
      const result = validateTag?.(transformed) ?? true
      if (result === true) next.push(transformed)
      else lastError = typeof result === 'string' ? result : 'Invalid tag.'
    }
    setLocalError(lastError)
    if (next.length !== value.length) {
      updateTags(next)
      setInputValue('')
    }
  }

  const removeTag = (index: number) => {
    if (disabled || readOnly) return
    const newTags = [...value]
    newTags.splice(index, 1)
    updateTags(newTags)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter') {
      e.preventDefault()
      addTags([inputValue])
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value.length - 1)
    } else if (e.key === ',' || e.key === ';') {
      e.preventDefault()
      addTags([inputValue])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value

    // Check for separator pattern
    if (separator) {
      const parts = val.split(separator)
      if (parts.length > 1) {
        addTags(parts.slice(0, -1))
        setInputValue(parts[parts.length - 1])
        return
      }
    }

    setInputValue(val)
    setLocalError(null)
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text/plain')
    const parts = pasted.split(/[,;\n\t]+/)
    addTags(parts)
  }

  return (
    <div className={className} style={style} role={canAdd ? undefined : 'group'}
      aria-labelledby={!canAdd ? ariaLabelledBy ?? (label ? fieldIds.labelId : undefined) : undefined}
      aria-label={canAdd ? undefined : ariaLabel}>
      <input ref={resetRef} type="hidden" form={form} />
      {name && value.map((tag, index) => <input key={index} type="hidden" form={form} name={name} value={tag} disabled={disabled} />)}
      {label && (
        <label id={fieldIds.labelId} htmlFor={canAdd ? fieldIds.id : undefined} style={{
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

      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: styles.gap,
          padding: styles.padding,
          backgroundColor: disabled ? 'var(--bg-tertiary)' : 'var(--field-surface, var(--bg-secondary))',
          border: `1px solid ${displayError ? 'var(--error-text)' : 'var(--border-color)'}`,
          borderRadius: 'var(--radius-md)',
          cursor: disabled ? 'not-allowed' : 'text',
          transition: 'border-color 0.15s ease',
          minHeight: size === 'sm' ? 32 : size === 'lg' ? 48 : 40
        }}
        onFocus={() => {
          const container = inputRef.current?.parentElement
          if (container) {
            container.style.outline = 'var(--forge-focus-outline, 2px solid var(--focus-ring))'
            container.style.outlineOffset = '2px'
          }
        }}
        onBlur={() => {
          const container = inputRef.current?.parentElement
          if (container) {
            container.style.outline = 'none'
          }
        }}
      >
        {value.map((tag, index) => (
          <span
            key={index}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: styles.tagPadding,
              backgroundColor: variant === 'pills' ? 'var(--bg-active)' : 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              borderRadius: variant === 'pills' ? 'var(--radius-full)' : 'var(--radius-xs)',
              fontSize: styles.fontSize,
              fontWeight: 500
            }}
          >
            {tag}
            {!disabled && !readOnly && (
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={(e) => {
                  e.stopPropagation()
                  removeTag(index)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: variant === 'pills' ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                  borderRadius: '50%',
                  width: 16,
                  height: 16,
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.backgroundColor = variant === 'pills'
                    ? 'rgba(255,255,255,0.2)'
                    : 'var(--bg-hover)'
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.backgroundColor = 'transparent'
                }}
              >
                <Dismiss12Regular />
              </button>
            )}
          </span>
        ))}

        {canAdd && (
          <input
            ref={attach}
            id={fieldIds.id}
            form={form}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={value.length === 0 ? placeholder : ''}
            disabled={disabled}
            required={required && value.length === 0}
            aria-required={required || undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={mergeDescriptions(ariaDescribedBy, feedbackId)}
            aria-invalid={displayError ? true : ariaInvalid}
            style={{
              flex: 1,
              minWidth: 80,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: styles.fontSize,
              color: 'var(--text-primary)',
              padding: 0
            }}
          />
        )}
      </div>

      {(hint || displayError) && (
        <p id={feedbackId} style={{
          margin: '0.375rem 0 0',
          fontSize: '0.75rem',
          color: displayError ? 'var(--error-text)' : 'var(--text-muted)'
        }}>
          {displayError || hint}
        </p>
      )}
    </div>
  )
})

// EMAIL TAG INPUT (Preset for emails)
export type EmailTagInputProps = Omit<TagInputProps, 'validateTag' | 'transformTag'>

export const EmailTagInput = forwardRef<HTMLInputElement, EmailTagInputProps>(function EmailTagInput(props, ref) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  return (
    <TagInput
      {...props}
      ref={ref}
      placeholder={props.placeholder || 'Add an email...'}
      validateTag={(tag) => emailRegex.test(tag) ? true : 'Invalid email'}
      transformTag={(tag) => tag.toLowerCase().trim()}
    />
  )
})
