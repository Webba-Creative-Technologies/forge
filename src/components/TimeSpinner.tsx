import { useRef, type CSSProperties } from 'react'
import { ChevronUp16Regular, ChevronDown16Regular } from '@fluentui/react-icons'

const pad = (value: number) => String(value).padStart(2, '0')

interface SpinCellProps {
  label: string
  value: number
  onChange: (next: number) => void
  min: number
  max: number
  step?: number
}

function SpinCell({ label, value, onChange, min, max, step = 1 }: SpinCellProps) {
  const digits = useRef({ text: '', at: 0 })
  const increment = Number.isFinite(step) ? Math.min(max - min + 1, Math.max(1, Math.floor(step))) : 1
  const last = min + Math.floor((max - min) / increment) * increment
  const inc = () => {
    const next = min + (Math.floor((value - min) / increment) + 1) * increment
    onChange(next > last ? min : next)
  }
  const dec = () => {
    const prev = min + (Math.ceil((value - min) / increment) - 1) * increment
    onChange(prev < min ? last : prev)
  }
  const chevronStyle: CSSProperties = {
    width: 28,
    height: 18,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    borderRadius: 'var(--radius-xs)'
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={inc} className="interactive-icon" style={chevronStyle} tabIndex={-1}>
        <ChevronUp16Regular />
      </button>
      <div role="spinbutton" tabIndex={0} onBlur={() => { digits.current.text = '' }} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
        onKeyDown={event => {
          if (event.key === 'ArrowUp') inc()
          else if (event.key === 'ArrowDown') dec()
          else if (event.key === 'Home') onChange(min)
          else if (event.key === 'End') onChange(last)
          else if (/^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const now = event.timeStamp
            const previous = now - digits.current.at < 1000 ? digits.current.text : ''
            const pair = previous + event.key
            const text = pair.length <= 2 && Number(pair) <= max ? pair : event.key
            digits.current = { text: text.length === 2 ? '' : text, at: now }
            if (Number(text) >= min) onChange(Number(text))
          } else return
          if (!/^[0-9]$/.test(event.key)) digits.current.text = ''
          event.preventDefault()
        }} style={{
        width: 40,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-tertiary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.9375rem',
        fontWeight: 600,
        color: 'var(--text-primary)',
        fontVariantNumeric: 'tabular-nums'
      }}>
        {pad(value)}
      </div>
      <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} onClick={dec} className="interactive-icon" style={chevronStyle} tabIndex={-1}>
        <ChevronDown16Regular />
      </button>
    </div>
  )
}

interface TimeSpinnerProps {
  hours: number
  minutes: number
  seconds: number
  period: 'AM' | 'PM'
  format: '12h' | '24h'
  showSeconds: boolean
  minuteStep: number
  onHoursChange: (h: number) => void
  onMinutesChange: (m: number) => void
  onSecondsChange: (s: number) => void
  onPeriodChange: (p: 'AM' | 'PM') => void
}

export function TimeSpinner({
  hours,
  minutes,
  seconds,
  period,
  format,
  showSeconds,
  minuteStep,
  onHoursChange,
  onMinutesChange,
  onSecondsChange,
  onPeriodChange
}: TimeSpinnerProps) {
  const maxHours = format === '12h' ? 12 : 23
  const minHours = format === '12h' ? 1 : 0

  const colon: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: '0 4px',
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    alignSelf: 'center'
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      padding: '0.5rem 0'
    }}>
      <SpinCell label="Hours" value={hours} onChange={onHoursChange} min={minHours} max={maxHours} />
      <span aria-hidden="true" style={colon}>:</span>
      <SpinCell label="Minutes" value={minutes} onChange={onMinutesChange} min={0} max={59} step={minuteStep} />
      {showSeconds && (
        <>
          <span aria-hidden="true" style={colon}>:</span>
          <SpinCell label="Seconds" value={seconds} onChange={onSecondsChange} min={0} max={59} />
        </>
      )}
      {format === '12h' && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          marginInlineStart: 4,
          alignSelf: 'center',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden'
        }}>
          {(['AM', 'PM'] as const).map(p => {
            const active = p === period
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => onPeriodChange(p)}
                style={{
                  padding: '6px 10px',
                  border: 'none',
                  background: active ? 'var(--bg-active)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {p}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
