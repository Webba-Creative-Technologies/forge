import { createContext, useContext, useState, useRef, useEffect, useId, type CSSProperties, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNativeReset } from '../hooks/useFieldControl'
import { useModalPortal } from '../hooks/useModalLayer'
import { useOverlayPosition } from '../hooks/useOverlayPosition'
import { clampDay, localDateKey, outsideDates, useDateGrid } from '../hooks/useDateGrid'
import {
  Calendar20Regular,
  Dismiss20Regular
} from '@fluentui/react-icons'
import { SIZES } from './Button'
import { TimeSpinner } from './TimeSpinner'
import { calendarPopupSurface } from './calendarPopupSurface'
import { CalendarDayButton, DateCalendar } from './DateCalendar'
import type { DayButtonProps, WeekdaysProps } from 'react-day-picker'
import { Z_INDEX } from '../constants'

const pad = (n: number) => n.toString().padStart(2, '0')

interface CalendarGridPanelProps {
  viewDate: Date
  onViewDateChange: (d: Date) => void
  selectedDate: Date | null
  onSelectDate: (d: Date) => void
  minDate?: Date
  maxDate?: Date
  locale: string
}

const PickerDayNavigation = createContext<ReturnType<typeof useDateGrid>['dayProps'] | null>(null)

function PickerDayButton(props: DayButtonProps) {
  const navigation = useContext(PickerDayNavigation)?.(props.day.date)
  return <CalendarDayButton {...props} {...navigation} onFocus={event => {
    props.onFocus?.(event)
    navigation?.onFocus()
  }} />
}

function PickerWeekdays(props: WeekdaysProps) {
  // Keep the field's localized weekday names available to assistive technology.
  return <thead><tr {...props} /></thead>
}

function CalendarGridPanel({ viewDate, onViewDateChange, selectedDate, onSelectDate, minDate, maxDate, locale }: CalendarGridPanelProps) {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  const grid = useDateGrid({
    dates: Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
    preferred: viewDate, onNavigate: onViewDateChange, locale, weekStartsOn: 1, minDate, maxDate, focusOnMount: true
  })
  // Keep the unbounded ends navigable, including dates outside DayPicker's default century.
  const currentYear = new Date().getFullYear()
  const startMonth = minDate ?? new Date(Math.min(year, currentYear) - 100, 0)
  const endMonth = maxDate ?? new Date(Math.max(year, currentYear) + 100, 11)
  const monthYear = (date: Date) => date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  return <div ref={grid.ref}>
    <PickerDayNavigation.Provider value={grid.dayProps}>
      <DateCalendar mode="single" required month={viewDate} onMonthChange={onViewDateChange}
        selected={selectedDate ?? undefined} onSelect={onSelectDate}
        captionLayout="dropdown" startMonth={startMonth} endMonth={endMonth}
        disabled={day => outsideDates(day, minDate, maxDate)} weekStartsOn={1} showOutsideDays={false}
        cellSize="min(2.25rem, calc((100vw - 42px) / 7))"
        style={{ border: 0, borderRadius: 0, padding: 0, background: 'transparent', marginInline: 'auto' }}
        components={{ DayButton: PickerDayButton, Weekdays: PickerWeekdays }}
        formatters={{
          formatCaption: monthYear,
          formatMonthDropdown: date => date.toLocaleDateString(locale, { month: 'short' }),
          formatYearDropdown: date => date.toLocaleDateString(locale, { year: 'numeric' }),
          formatWeekdayName: date => date.toLocaleDateString(locale, { weekday: 'short' }),
          formatDay: date => date.toLocaleDateString(locale, { day: 'numeric' })
        }}
        labels={{
          labelPrevious: () => 'Previous month', labelNext: () => 'Next month',
          labelGrid: monthYear,
          labelDayButton: day => day.toLocaleDateString(locale, { dateStyle: 'full' }),
          labelWeekday: day => day.toLocaleDateString(locale, { weekday: 'long' })
        }} />
    </PickerDayNavigation.Provider>
  </div>
}

// DATE PICKER
interface DateFieldProps {
  value?: Date | null
  /** @default null */
  defaultValue?: Date | null
  onChange?: (date: Date | null) => void
  id?: string
  name?: string
  form?: string
  label?: string
  'aria-label'?: string
  'aria-describedby'?: string
  /** @default 'Select a date' */
  placeholder?: string
  minDate?: Date
  maxDate?: Date
  /** @default 'en-US' */
  locale?: string
  disabled?: boolean
  error?: string
  hint?: string
  /** @default true */
  clearable?: boolean
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg'
  required?: boolean
}

export interface DateRange {
  start: Date | null
  end: Date | null
}

interface RangeFieldProps extends Pick<DateFieldProps,
  'label' | 'form' | 'minDate' | 'maxDate' | 'locale' | 'disabled' | 'error' | 'hint' | 'clearable' | 'size' | 'required'> {
  mode: 'range'
  /** Controlled start and end dates. */
  value: DateRange
  onChange: (range: DateRange) => void
  /** Name used to submit the start date. */
  startName?: string
  /** Name used to submit the end date. */
  endName?: string
  /** @default 'Start' */
  startPlaceholder?: string
  /** @default 'End' */
  endPlaceholder?: string
  className?: string
  style?: CSSProperties
}

interface SingleDateProps extends DateFieldProps {
  /** @default 'single' */
  mode?: 'single'
}

export type DatePickerProps = SingleDateProps | RangeFieldProps

function useDateValue(controlled: Date | null | undefined, initial: Date | null, notify: DateFieldProps['onChange']) {
  const [local, setLocal] = useState(initial)
  return {
    value: controlled === undefined ? local : controlled,
    change(next: Date | null) {
      if (controlled === undefined) setLocal(next)
      notify?.(next)
    },
    setLocal
  }
}

function useDatePopup(open: boolean, setOpen: (value: boolean) => void) {
  const ref = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const placement = useOverlayPosition(open, buttonRef, popupRef, 'bottom', 'start')

  function close(restoreFocus = true) {
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  useModalPortal(open, popupRef, close)

  useEffect(() => {
    if (!open) return
    const root = ref.current
    if (!root) return
    const document = root.ownerDocument
    const contains = (target: Node | null) => root.contains(target) || popupRef.current?.contains(target)
    const handlePointer = (event: PointerEvent) => {
      if (!contains(event.target as Node)) setOpen(false)
    }
    const handleFocus = (event: FocusEvent) => {
      if (!contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('focusin', handleFocus)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('focusin', handleFocus)
    }
  }, [open, setOpen])

  return {
    ref, buttonRef, popupRef, placement, close,
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (!open || event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }
}

const visuallyHiddenInput: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, border: 0, opacity: 0, pointerEvents: 'none'
}

function DateFormValue({ name, form, value, disabled, required, minDate, maxDate, withTime, onInvalid }: Pick<DateFieldProps,
  'name' | 'form' | 'value' | 'disabled' | 'required' | 'minDate' | 'maxDate'> & { withTime?: boolean; onInvalid: (focus: boolean) => void }) {
  if (!name && !required) return null

  const dateValue = value ? localDateKey(value) : ''
  const time = withTime && value ? `T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}` : ''

  return <input
    type={withTime ? 'datetime-local' : 'date'}
    name={name}
    form={form}
    value={dateValue + time}
    onChange={() => {}}
    required={required}
    disabled={disabled}
    min={minDate ? localDateKey(minDate) + (withTime ? 'T00:00' : '') : undefined}
    max={maxDate ? localDateKey(maxDate) + (withTime ? 'T23:59:59' : '') : undefined}
    step={withTime ? 'any' : undefined}
    tabIndex={-1}
    aria-hidden="true"
    style={visuallyHiddenInput}
    onInvalid={event => {
      const input = event.currentTarget
      const firstInvalid = Array.from(input.form?.elements ?? []).find(element => element.matches('input:invalid, select:invalid, textarea:invalid, button:invalid'))
      event.preventDefault()
      onInvalid(firstInvalid === undefined || firstInvalid === input)
    }}
  />
}

function dateTriggerAria(label: string | undefined, labelId: string, valueId: string, ariaLabel: string | undefined, text: string) {
  if (ariaLabel) return { 'aria-label': `${ariaLabel}${ariaLabel === text ? '' : `, ${text}`}` }
  if (!label) return {}
  return { 'aria-labelledby': label === text ? labelId : `${labelId} ${valueId}` }
}

export function DatePicker(props: DatePickerProps) {
  return props.mode === 'range' ? <RangeDateFields {...props} /> : <SingleDateField {...props} />
}

function RangeDateFields({
  value,
  onChange,
  label,
  startName,
  endName,
  form,
  startPlaceholder = 'Start',
  endPlaceholder = 'End',
  minDate,
  maxDate,
  locale,
  disabled,
  error,
  hint,
  clearable = true,
  size = 'md',
  required,
  className,
  style
}: RangeFieldProps) {
  const id = useId()
  const labelId = `${id}-label`
  const feedbackId = `${id}-feedback`
  const handleStart = (start: Date | null) => {
    if (!start || (value.end && localDateKey(start) > localDateKey(value.end))) {
      onChange({ start, end: null })
      return
    }
    onChange({ start, end: value.end })
  }

  const handleEnd = (end: Date | null) => {
    onChange({ start: value.start, end })
  }

  return (
    <div role="group" aria-labelledby={label ? labelId : undefined} aria-label={label ? undefined : 'Date range'}
      aria-describedby={error || hint ? feedbackId : undefined} className={className} style={style}>
      {label && (
        <div id={labelId} style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontSize: '0.8rem',
          fontWeight: 500,
          color: 'var(--text-secondary)'
        }}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))', gap: 'var(--spacing-sm)' }}>
        <div style={{ minWidth: 0 }}>
          <SingleDateField
            value={value.start}
            onChange={handleStart}
            name={startName}
            form={form}
            label={startPlaceholder}
            aria-describedby={error || hint ? feedbackId : undefined}
            placeholder={startPlaceholder}
            minDate={minDate}
            maxDate={maxDate}
            locale={locale}
            disabled={disabled}
            clearable={clearable}
            size={size}
            required={required}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <SingleDateField
            value={value.end}
            onChange={handleEnd}
            name={endName}
            form={form}
            label={endPlaceholder}
            aria-describedby={error || hint ? feedbackId : undefined}
            placeholder={endPlaceholder}
            minDate={value.start && (!minDate || localDateKey(value.start) >= localDateKey(minDate)) ? value.start : minDate}
            maxDate={maxDate}
            locale={locale}
            disabled={disabled || !value.start}
            clearable={clearable}
            size={size}
            required={required}
          />
        </div>
      </div>
      {error && (
        <p id={feedbackId} role="alert" style={{ marginTop: 6, fontSize: '0.75rem', color: 'var(--error-text)' }}>{error}</p>
      )}
      {hint && !error && (
        <p id={feedbackId} style={{ marginTop: 6, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{hint}</p>
      )}
    </div>
  )
}

function SingleDateField({
  value: controlled,
  defaultValue = null,
  onChange: notify,
  id,
  name,
  form,
  label,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
  placeholder = 'Select a date',
  minDate,
  maxDate,
  locale = 'en-US',
  disabled,
  error,
  hint,
  clearable = true,
  size = 'md',
  required
}: DateFieldProps) {
  const { value, change: onChange, setLocal } = useDateValue(controlled, defaultValue, notify)
  const fieldId = useId()
  const triggerId = id ?? fieldId
  const labelId = `${fieldId}-label`
  const valueId = `${fieldId}-value`
  const popupId = `${fieldId}-popup`
  const feedbackId = `${fieldId}-feedback`
  const requiredId = `${fieldId}-required`
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => clampDay(value ?? new Date(), minDate, maxDate))
  const [invalid, setInvalid] = useState(false)
  const popup = useDatePopup(open, setOpen)
  useNativeReset(popup.buttonRef, () => {
    setLocal(defaultValue)
    setOpen(false)
    setInvalid(false)
  })
  const s = SIZES[size]
  const invalidDate = invalid && (!value || outsideDates(value, minDate, maxDate))
  const feedback = error ?? (invalidDate ? (value ? 'Select a date within the allowed range.' : 'Select a date.') : hint)
  const valueText = value?.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) ?? placeholder
  const description = [describedBy, required ? requiredId : null, feedback ? feedbackId : null].filter(Boolean).join(' ') || undefined

  const selectDate = (date: Date) => {
    onChange(date)
    popup.close()
  }

  return (
    <div ref={popup.ref} style={{ position: 'relative' }}>
      {required && <span id={requiredId} hidden>Required.</span>}
      <DateFormValue {...{ name, form, value, disabled, required, minDate, maxDate }} onInvalid={focus => {
        setInvalid(true)
        if (focus) popup.buttonRef.current?.focus()
      }} />
      {label && (
        <label id={labelId} htmlFor={triggerId} style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontSize: '0.8rem',
          fontWeight: 500,
          color: 'var(--text-secondary)'
        }}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <button
          id={triggerId}
          ref={popup.buttonRef}
          type="button"
          form={form}
          disabled={disabled}
          {...dateTriggerAria(label, labelId, valueId, ariaLabel, valueText)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          aria-describedby={description}
          aria-invalid={!!error || invalidDate || undefined}
          onKeyDown={popup.onKeyDown}
          onClick={() => {
            if (!open) setViewDate(clampDay(value ?? new Date(), minDate, maxDate))
            setOpen(!open)
          }}
          style={{
            width: '100%',
            height: s.height,
            padding: '0 0.75rem',
            paddingInlineEnd: clearable && value ? '2.5rem' : '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            backgroundColor: 'var(--field-surface, var(--bg-secondary))',
            border: `1px solid ${error || invalidDate ? 'var(--error-text)' : 'var(--border-color)'}`,
            outlineColor: 'var(--focus-ring)',
            outlineOffset: 2,
            borderRadius: s.borderRadius,
            color: value ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: s.fontSize,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            textAlign: 'start',
            transition: 'border-color 0.15s ease',
            boxSizing: 'border-box'
          }}
        >
          <Calendar20Regular style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span id={valueId} style={{ flex: 1 }}>{valueText}</span>
        </button>

        {clearable && value && !disabled && (
          <button
            type="button"
            onClick={() => { popup.close(); onChange(null) }}
            style={{
              position: 'absolute',
              insetInlineEnd: '0.75rem',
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
            aria-label="Clear date"
          >
            <Dismiss20Regular style={{ fontSize: 12 }} />
          </button>
        )}
      </div>

      {open && createPortal(
        <div
          id={popupId}
          ref={popup.popupRef}
          role="dialog"
          dir={popup.placement.direction}
          aria-label={label ?? ariaLabel ?? placeholder}
          onKeyDown={popup.onKeyDown}
          style={{
            position: 'fixed',
            top: popup.placement.top,
            left: popup.placement.left,
            ...calendarPopupSurface,
            zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.blocking})`,
            padding: '0.75rem',
            width: 280,
            maxWidth: 'calc(100vw - 16px)',
            boxSizing: 'border-box',
            animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)'
          }}
        >
          <CalendarGridPanel
            viewDate={viewDate}
            onViewDateChange={setViewDate}
            selectedDate={value}
            onSelectDate={selectDate}
            minDate={minDate}
            maxDate={maxDate}
            locale={locale}
          />

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '0.75rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            {clearable && <button
              type="button"
              onClick={() => { popup.close(); onChange(null) }}
              className="interactive-row"
              style={footerBtnStyle('muted')}
            >
              Clear
            </button>}
            <button
              type="button"
              onClick={() => selectDate(new Date())}
              disabled={outsideDates(new Date(), minDate, maxDate)}
              className="interactive-row"
              style={footerBtnStyle('primary')}
            >
              Today
            </button>
          </div>
        </div>,
        document.body
      )}

      {feedback && (
        <p id={feedbackId} aria-live="polite" style={{ color: error || invalidDate ? 'var(--error-text)' : 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{feedback}</p>
      )}
    </div>
  )
}

function footerBtnStyle(tone: 'muted' | 'primary'): CSSProperties {
  return {
    padding: '0.375rem 0.75rem',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    color: tone === 'primary' ? 'var(--text-primary)' : 'var(--text-muted)',
    fontSize: '0.8125rem',
    cursor: 'pointer'
  }
}

// DATE TIME PICKER (unified single-input, single-popup)
export interface DateTimePickerProps extends DateFieldProps {
  format?: '12h' | '24h'
  minuteStep?: number
  showSeconds?: boolean
  showNow?: boolean
  nowLabel?: string
  okLabel?: string
  clearLabel?: string
}

interface PendingState {
  date: Date | null
  hours: number
  minutes: number
  seconds: number
  period: 'AM' | 'PM'
}

function toPending(value: Date | null, format: '12h' | '24h'): PendingState {
  const base = value || new Date()
  const h24 = base.getHours()
  return {
    date: value,
    hours: format === '12h' ? (h24 % 12 || 12) : h24,
    minutes: base.getMinutes(),
    seconds: base.getSeconds(),
    period: h24 >= 12 ? 'PM' : 'AM'
  }
}

function pendingToDate(p: PendingState, format: '12h' | '24h', showSeconds: boolean): Date | null {
  if (!p.date) return null
  const out = new Date(p.date)
  let h = p.hours
  if (format === '12h') {
    const base = p.hours % 12
    h = p.period === 'PM' ? base + 12 : base
  }
  out.setHours(h, p.minutes, showSeconds ? p.seconds : 0, 0)
  return out
}

export function DateTimePicker({
  value: controlled,
  defaultValue = null,
  onChange: notify,
  id,
  name,
  form,
  label,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
  placeholder = 'Select date and time',
  minDate,
  maxDate,
  locale = 'en-US',
  disabled,
  error,
  hint,
  clearable = true,
  size = 'md',
  required,
  format = '24h',
  minuteStep = 1,
  showSeconds = false,
  showNow = true,
  nowLabel = 'Now',
  okLabel = 'OK',
  clearLabel = 'Clear'
}: DateTimePickerProps) {
  const { value, change: onChange, setLocal } = useDateValue(controlled, defaultValue, notify)
  const fieldId = useId()
  const triggerId = id ?? fieldId
  const labelId = `${fieldId}-label`
  const valueId = `${fieldId}-value`
  const popupId = `${fieldId}-popup`
  const feedbackId = `${fieldId}-feedback`
  const requiredId = `${fieldId}-required`
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<PendingState>(() => toPending(value, format))
  const [viewDate, setViewDate] = useState(() => clampDay(value ?? new Date(), minDate, maxDate))
  const [invalid, setInvalid] = useState(false)
  const popup = useDatePopup(open, setOpen)
  useNativeReset(popup.buttonRef, () => {
    setLocal(defaultValue)
    setOpen(false)
    setInvalid(false)
  })
  const s = SIZES[size]
  const invalidDate = invalid && (!value || outsideDates(value, minDate, maxDate))
  const feedback = error ?? (invalidDate ? (value ? 'Select a date within the allowed range.' : 'Select a date and time.') : hint)
  const description = [describedBy, required ? requiredId : null, feedback ? feedbackId : null].filter(Boolean).join(' ') || undefined

  const formatDisplay = (d: Date | null) => {
    if (!d) return ''
    const datePart = d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    let timePart: string
    if (format === '12h') {
      const h12 = d.getHours() % 12 || 12
      const suffix = d.getHours() >= 12 ? 'PM' : 'AM'
      timePart = showSeconds
        ? `${pad(h12)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${suffix}`
        : `${pad(h12)}:${pad(d.getMinutes())} ${suffix}`
    } else {
      timePart = showSeconds
        ? `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
        : `${pad(d.getHours())}:${pad(d.getMinutes())}`
    }
    return `${datePart}, ${timePart}`
  }

  const toggle = () => {
    if (disabled) return
    if (!open) {
      setPending(toPending(value, format))
      setViewDate(clampDay(value ?? new Date(), minDate, maxDate))
    }
    setOpen(!open)
  }

  const commit = () => {
    const out = pendingToDate(pending, format, showSeconds)
    if (!out || outsideDates(out, minDate, maxDate)) return
    onChange(out)
    popup.close()
  }

  const setNow = () => {
    const n = new Date()
    setPending(toPending(n, format))
    setViewDate(n)
  }

  const clearAll = () => {
    onChange(null)
    popup.close()
  }

  const valueText = value ? formatDisplay(value) : placeholder
  const pendingValid = pending.date !== null && !outsideDates(pending.date, minDate, maxDate)

  return (
    <div ref={popup.ref} style={{ position: 'relative' }}>
      {required && <span id={requiredId} hidden>Required.</span>}
      <DateFormValue withTime {...{ name, form, value, disabled, required, minDate, maxDate }} onInvalid={focus => {
        setInvalid(true)
        if (focus) popup.buttonRef.current?.focus()
      }} />
      {label && (
        <label id={labelId} htmlFor={triggerId} style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontSize: '0.8rem',
          fontWeight: 500,
          color: 'var(--text-secondary)'
        }}>
          {label}
          {required && <span aria-hidden="true" style={{ color: 'var(--error-text)', marginLeft: 4 }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <button
          id={triggerId}
          ref={popup.buttonRef}
          type="button"
          form={form}
          onClick={toggle}
          onKeyDown={popup.onKeyDown}
          disabled={disabled}
          {...dateTriggerAria(label, labelId, valueId, ariaLabel, valueText)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          aria-describedby={description}
          aria-invalid={!!error || invalidDate || undefined}
          style={{
            width: '100%',
            height: s.height,
            padding: '0 0.75rem',
            paddingInlineEnd: clearable && value ? '2.5rem' : '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            backgroundColor: 'var(--field-surface, var(--bg-secondary))',
            border: `1px solid ${error || invalidDate ? 'var(--error-text)' : 'var(--border-color)'}`,
            outlineColor: 'var(--focus-ring)',
            outlineOffset: 2,
            borderRadius: s.borderRadius,
            color: value ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: s.fontSize,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            textAlign: 'start',
            transition: 'border-color 0.15s ease',
            boxSizing: 'border-box'
          }}
        >
          <Calendar20Regular style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span id={valueId} style={{ flex: 1 }}>{valueText}</span>
        </button>

        {clearable && value && !disabled && (
          <button
            type="button"
            onClick={clearAll}
            style={{
              position: 'absolute',
              insetInlineEnd: '0.75rem',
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
            aria-label="Clear value"
          >
            <Dismiss20Regular style={{ fontSize: 12 }} />
          </button>
        )}
      </div>

      {open && createPortal(
        <div
          id={popupId}
          ref={popup.popupRef}
          role="dialog"
          dir={popup.placement.direction}
          aria-label={label ?? ariaLabel ?? placeholder}
          onKeyDown={popup.onKeyDown}
          style={{
            position: 'fixed',
            top: popup.placement.top,
            left: popup.placement.left,
            ...calendarPopupSurface,
            zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.blocking})`,
            padding: 0,
            width: 440 + (format === '12h' ? 80 : 0) + (showSeconds ? 60 : 0),
            maxWidth: 'calc(100vw - 16px)',
            maxHeight: 'calc(100vh - 16px)',
            overflow: 'auto',
            boxSizing: 'border-box',
            animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'stretch', flexWrap: 'wrap' }}>
            <div style={{ padding: '0.75rem', width: 280, maxWidth: '100%', boxSizing: 'border-box', flex: '0 0 auto' }}>
              <CalendarGridPanel
                viewDate={viewDate}
                onViewDateChange={setViewDate}
                selectedDate={pending.date}
                onSelectDate={d => setPending(p => ({ ...p, date: d }))}
                minDate={minDate}
                maxDate={maxDate}
                locale={locale}
              />
            </div>
            <div style={{ width: 1, backgroundColor: 'var(--border-color)' }} />
            <div style={{
              padding: '0.75rem',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.5rem',
                textAlign: 'center'
              }}>
                Time
              </div>
              <TimeSpinner
                hours={pending.hours}
                minutes={pending.minutes}
                seconds={pending.seconds}
                period={pending.period}
                format={format}
                showSeconds={showSeconds}
                minuteStep={minuteStep}
                onHoursChange={h => setPending(p => ({ ...p, hours: h }))}
                onMinutesChange={m => setPending(p => ({ ...p, minutes: m }))}
                onSecondsChange={sec => setPending(p => ({ ...p, seconds: sec }))}
                onPeriodChange={pe => setPending(p => ({ ...p, period: pe }))}
              />
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '0.625rem 0.75rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {showNow && (
                <button
                  type="button"
                  onClick={setNow}
                  disabled={outsideDates(new Date(), minDate, maxDate)}
                  className="interactive-row"
                  style={footerBtnStyle('muted')}
                >
                  {nowLabel}
                </button>
              )}
              {clearable && value && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="interactive-row"
                  style={footerBtnStyle('muted')}
                >
                  {clearLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={commit}
              disabled={!pendingValid}
              style={{
                padding: '0.4375rem 0.875rem',
                background: pendingValid ? 'var(--brand-fill)' : 'var(--bg-tertiary)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                color: pendingValid ? 'var(--brand-on-primary)' : 'var(--text-muted)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: pendingValid ? 'pointer' : 'not-allowed'
              }}
            >
              {okLabel}
            </button>
          </div>
        </div>,
        document.body
      )}

      {feedback && (
        <p id={feedbackId} aria-live="polite" style={{ marginTop: 6, fontSize: '0.75rem', color: error || invalidDate ? 'var(--error-text)' : 'var(--text-muted)' }}>{feedback}</p>
      )}
    </div>
  )
}
