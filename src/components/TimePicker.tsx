import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Clock20Regular } from '@fluentui/react-icons'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'
import { Button, SIZES } from './Button'
import { Popover, PopoverContent, PopoverTrigger } from './Popover'
import { TimeSpinner } from './TimeSpinner'
import { calendarPopupSurface } from './calendarPopupSurface'

export interface TimePickerProps {
  /** A 24-hour time string, HH:mm or HH:mm:ss. */
  value?: string
  defaultValue?: string
  onChange?: (time: string) => void
  onValueChange?: (time: string) => void
  format?: '12h' | '24h'
  showSeconds?: boolean
  minuteStep?: number
  disabled?: boolean
  placeholder?: string
  label?: string
  error?: string
  hint?: string
  size?: 'sm' | 'md' | 'lg'
  required?: boolean
  name?: string
  form?: string
  id?: string
  'aria-label'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  className?: string
  style?: CSSProperties
}

type ClockTime = { hours: number; minutes: number; seconds: number }
const pad = (part: number) => String(part).padStart(2, '0')

function parseTime(value: string): ClockTime | undefined {
  const match = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(value)
  if (!match) return
  const hours = Number(match[1]), minutes = Number(match[2]), seconds = Number(match[3] ?? 0)
  if (hours < 24 && minutes < 60 && seconds < 60) return { hours, minutes, seconds }
}

function timeString({ hours, minutes, seconds }: ClockTime, showSeconds: boolean, format: '12h' | '24h' = '24h') {
  const displayHour = format === '12h' ? hours % 12 || 12 : hours
  return pad(displayHour) + ':' + pad(minutes) + (showSeconds ? ':' + pad(seconds) : '')
    + (format === '12h' ? (hours >= 12 ? ' PM' : ' AM') : '')
}

export function TimePicker({
  value, defaultValue = '', onChange, onValueChange = onChange, format = '24h', showSeconds = false,
  minuteStep = 1, disabled, placeholder = 'Select a time', label, error, hint, size = 'md',
  required, name, form, id, 'aria-label': accessibleLabel, 'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid, className, style
}: TimePickerProps) {
  const s = SIZES[size]
  const [isOpen, setIsOpen] = useState(false)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const committed = parseTime(value ?? uncontrolledValue)
  const initialTime = { hours: format === '12h' ? 0 : 12, minutes: 0, seconds: 0 }
  const [draft, setDraft] = useState<ClockTime>(initialTime)
  const [invalid, setInvalid] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const field = useFieldIds(id)
  const period = draft.hours >= 12 ? 'PM' : 'AM'
  const display = committed ? timeString(committed, showSeconds, format) : placeholder
  const fieldLabel = accessibleLabel || label
  const feedback = error || (required && invalid && !committed ? 'Select a time.' : undefined)

  useEffect(() => {
    if (disabled) setIsOpen(false)
  }, [disabled])

  useNativeReset(triggerRef, () => {
    if (value === undefined) setUncontrolledValue(defaultValue)
    setInvalid(false)
    setIsOpen(false)
  })

  function close() {
    setIsOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  function confirm() {
    const next = timeString(draft, showSeconds)
    if (value === undefined) setUncontrolledValue(next)
    setInvalid(false)
    onValueChange?.(next)
    close()
  }

  return (
    <div className={className} style={{ position: 'relative', minWidth: 0, ...style }}>
      {label && (
        <label htmlFor={field.id} style={{
          display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)'
        }}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginInlineStart: 4 }}>*</span>}
        </label>
      )}
      {required && <span id={field.id + '-required'} hidden>Required.</span>}
      {(name || required) && <input type="time" step="any" name={name} form={form} tabIndex={-1} aria-hidden="true"
        value={committed ? timeString(committed, showSeconds) : ''} onChange={() => {}} required={required} disabled={disabled}
        style={{ position: 'absolute', width: 1, height: 1, padding: 0, border: 0, opacity: 0, pointerEvents: 'none' }}
        onInvalid={event => {
          event.preventDefault()
          setInvalid(true)
          const control = event.currentTarget
          const firstInvalid = Array.from(control.form?.elements ?? []).find(element =>
            element.matches('input:invalid, select:invalid, textarea:invalid, button:invalid'))
          if (!firstInvalid || firstInvalid === control) triggerRef.current?.focus()
        }} />}
      <Popover open={isOpen && !disabled} onOpenChange={next => {
        if (next && disabled) return
        if (next) setDraft(committed ?? initialTime)
        setIsOpen(next)
      }} ariaLabel={fieldLabel || placeholder} closeOnScroll={false}>
        <PopoverTrigger style={{ display: 'flex', maxWidth: '100%', width: style?.width != null || style?.inlineSize != null ? '100%' : 'fit-content' }}>
          <button type="button" ref={triggerRef} id={field.id} form={form} disabled={disabled}
            aria-label={fieldLabel ? (fieldLabel === display ? fieldLabel : fieldLabel + ', ' + display) : undefined}
            aria-describedby={mergeDescriptions(describedBy, required ? field.id + '-required' : undefined,
              feedback ? field.errorId : hint ? field.hintId : undefined)}
            aria-invalid={Boolean(feedback || ariaInvalid) || undefined}
            style={{
              width: '100%', minWidth: 0, height: s.height, padding: '0 0.625rem', display: 'flex', alignItems: 'center',
              gap: '0.5rem', backgroundColor: 'var(--field-surface, var(--bg-secondary))',
              border: `1px solid ${feedback || ariaInvalid ? 'var(--error-text)' : 'var(--border-color)'}`,
              outlineColor: 'var(--focus-ring)', outlineOffset: 2, borderRadius: s.borderRadius,
              color: committed ? 'var(--text-primary)' : 'var(--text-muted)', fontSize: s.fontSize,
              cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
              textAlign: 'start', boxSizing: 'border-box'
            }}>
            <Clock20Regular aria-hidden="true" style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontVariantNumeric: 'tabular-nums' }}>{display}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" width="auto" style={calendarPopupSurface} container={triggerRef.current?.closest<HTMLElement>('[role="dialog"]')}
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              close()
            }
          }}>
          <TimeSpinner hours={format === '12h' ? draft.hours % 12 || 12 : draft.hours}
            minutes={draft.minutes} seconds={draft.seconds} period={period} format={format} showSeconds={showSeconds} minuteStep={minuteStep}
            onHoursChange={h => setDraft({ ...draft, hours: format === '12h' ? h % 12 + (period === 'PM' ? 12 : 0) : h })}
            onMinutesChange={minutes => setDraft({ ...draft, minutes })} onSecondsChange={seconds => setDraft({ ...draft, seconds })}
            onPeriodChange={p => setDraft({ ...draft, hours: draft.hours % 12 + (p === 'PM' ? 12 : 0) })} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
            <Button type="button" variant="secondary" size="sm" onClick={close}>Cancel</Button>
            <Button type="button" variant="primary" size="sm" onClick={confirm}>Confirm</Button>
          </div>
        </PopoverContent>
      </Popover>
      {(feedback || hint) && <p id={feedback ? field.errorId : field.hintId} style={{
        color: feedback ? 'var(--error-text)' : 'var(--text-muted)', fontSize: '0.75rem', margin: '0.25rem 0 0'
      }}>{feedback || hint}</p>}
    </div>
  )
}

export interface TimeRangePickerProps {
  startTime?: string
  endTime?: string
  defaultStartTime?: string
  defaultEndTime?: string
  onChange?: (start: string, end: string) => void
  format?: '12h' | '24h'
  showSeconds?: boolean
  minuteStep?: number
  disabled?: boolean
  label?: string
  startLabel?: string
  endLabel?: string
  startName?: string
  endName?: string
  form?: string
  error?: string
  className?: string
  style?: CSSProperties
}

export function TimeRangePicker({
  startTime, endTime, defaultStartTime = '', defaultEndTime = '', onChange, format = '24h', showSeconds,
  minuteStep, disabled, label, startLabel = 'Start time', endLabel = 'End time', startName, endName, form, error, className, style
}: TimeRangePickerProps) {
  const [internalStart, setStart] = useState(defaultStartTime)
  const [internalEnd, setEnd] = useState(defaultEndTime)
  const start = startTime ?? internalStart
  const end = endTime ?? internalEnd
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  const errorId = useId()
  useNativeReset(fieldsetRef, () => {
    setStart(defaultStartTime)
    setEnd(defaultEndTime)
  })
  const common = { format, showSeconds, minuteStep, disabled, form, 'aria-invalid': !!error,
    'aria-describedby': error ? errorId : undefined }

  return (
    <fieldset ref={fieldsetRef} form={form} className={className} disabled={disabled}
      style={{ minInlineSize: 0, padding: 0, margin: 0, border: 0, ...style }}>
      {label && <legend style={{ padding: 0, fontSize: '0.8125rem', fontWeight: 500, marginBottom: 6, color: 'var(--text-primary)' }}>{label}</legend>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <TimePicker {...common} value={start} name={startName} aria-label={startLabel} placeholder={startLabel} onChange={time => {
          if (startTime === undefined) setStart(time)
          onChange?.(time, end)
        }} />
        <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>–</span>
        <TimePicker {...common} value={end} name={endName} aria-label={endLabel} placeholder={endLabel} onChange={time => {
          if (endTime === undefined) setEnd(time)
          onChange?.(start, time)
        }} />
      </div>
      {error && <p id={errorId} style={{ fontSize: '0.75rem', color: 'var(--error-text)', marginTop: 4 }}>{error}</p>}
    </fieldset>
  )
}
