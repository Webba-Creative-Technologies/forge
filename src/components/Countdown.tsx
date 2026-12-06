import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Play16Filled, Pause16Filled, ArrowResetRegular } from '@fluentui/react-icons'
import { Button } from './Button'
import { Card } from './Card'
import { Badge } from './Badge'
import '../styles/countdown.css'

type Size = 'sm' | 'md' | 'lg'
type Unit = 'days' | 'hours' | 'minutes' | 'seconds'
type Phase = 'work' | 'break' | 'longBreak'
interface ClockProps {
  className?: string
  style?: CSSProperties
  /** Accessible name of the time display. */
  'aria-label'?: string
}
const units: Unit[] = ['days', 'hours', 'minutes', 'seconds']
const names = { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' }
const divisors = { days: 86400, hours: 3600, minutes: 60, seconds: 1 }
const pad = (value: number) => String(value).padStart(2, '0')
const whole = (value: number) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function useLatest<T>(value: T) {
  const ref = useRef(value)
  useClientLayoutEffect(() => { ref.current = value }, [value])
  return ref
}

// Recalculate from the clock when waking up, including returning to a suspended tab.
function scheduleClock(tick: () => number | null) {
  let timer: ReturnType<typeof setTimeout>
  function stop() {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('pageshow', refresh)
  }
  function refresh() {
    clearTimeout(timer)
    const delay = tick()
    if (delay === null) stop()
    else timer = setTimeout(refresh, delay)
  }
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', refresh)
  refresh()
  return stop
}

export interface CountdownProps extends ClockProps {
  targetDate: Date
  onComplete?: () => void
  showDays?: boolean
  showHours?: boolean
  showMinutes?: boolean
  showSeconds?: boolean
  labels?: { days?: string; hours?: string; minutes?: string; seconds?: string }
  size?: Size
  variant?: 'default' | 'compact' | 'cards'
}

function remaining(target: number) {
  return Math.max(0, Math.ceil((target - Date.now()) / 1000))
}

export function Countdown({
  targetDate, onComplete, showDays = true, showHours = true, showMinutes = true, showSeconds = true,
  labels, size = 'md', variant = 'default', 'aria-label': label = 'Countdown', style, ...appearance
}: CountdownProps) {
  const target = targetDate.getTime()
  const [sample, setSample] = useState(() => ({ target, seconds: remaining(target) }))
  const complete = useLatest(onComplete)
  const completed = useRef<number>()
  useEffect(() => {
    if (completed.current !== target) completed.current = undefined
    if (!Number.isFinite(target)) return
    return scheduleClock(() => {
      const ms = Math.max(0, target - Date.now())
      const seconds = Math.ceil(ms / 1000)
      setSample(previous => previous.target === target && previous.seconds === seconds ? previous : { target, seconds })
      if (ms > 0) return ms % 1000 || 1000
      if (completed.current !== target) {
        completed.current = target
        complete.current?.()
      }
      return null
    })
  }, [target, complete])
  const enabled = { days: showDays, hours: showHours, minutes: showMinutes, seconds: showSeconds }
  const visible = units.filter(key => enabled[key])
  if (!visible.length) return null
  let seconds = sample.target === target ? sample.seconds : remaining(target)
  return <div {...appearance} role="timer" aria-live="off" aria-label={label}
    style={{ '--clock-units': visible.length, ...style } as CSSProperties}
    data-slot="countdown" data-size={size} data-variant={variant}>
    {visible.map((key, index) => {
      const value = Number.isFinite(seconds) ? pad(Math.floor(seconds / divisors[key])) : '-'
      seconds %= divisors[key]
      const text = <><span data-slot="countdown-value" suppressHydrationWarning>{value}</span>{' '}<span data-slot="countdown-label">{labels?.[key] ?? names[key]}</span></>
      if (variant === 'cards') return <Card key={key} size="sm" data-unit={key} style={{ padding: '.625rem .25rem' }}>{text}</Card>
      return <span key={key} data-unit={key}>{text}{index < visible.length - 1 && <span aria-hidden="true" data-slot="countdown-separator">:</span>}</span>
    })}
  </div>
}

function display(seconds: number, hours = false) {
  const minutes = Math.floor(seconds / 60)
  return (hours && minutes >= 60 ? Math.floor(minutes / 60) + ':' + pad(minutes % 60) : pad(minutes)) + ':' + pad(seconds % 60)
}

// Freeze the elapsed milliseconds on pause so a partial second survives resume.
function useElapsedClock(autoStart: boolean, limit: number | undefined, onTick?: (elapsed: number) => void, onComplete?: () => void) {
  const state = useRef({ offset: 0, since: null as number | null, seconds: 0, complete: false })
  const [running, setRunning] = useState(autoStart)
  const [elapsed, setElapsed] = useState(0)
  const callbacks = useLatest({ onTick, onComplete })
  function update() {
    const clock = state.current
    if (clock.since === null) return null
    const ms = clock.offset + Math.max(0, Date.now() - clock.since)
    const seconds = Math.min(Math.floor(ms / 1000), limit ?? Infinity)
    if (seconds !== clock.seconds) {
      clock.seconds = seconds
      setElapsed(seconds)
      callbacks.current.onTick?.(seconds)
    }
    if (limit !== undefined && seconds >= limit) {
      clock.since = null
      clock.complete = true
      setRunning(false)
      callbacks.current.onComplete?.()
      return null
    }
    return 1000 - ms % 1000
  }
  const refresh = useLatest(update)
  useEffect(() => {
    if (!running || state.current.complete) return
    state.current.since ??= Date.now()
    return scheduleClock(() => refresh.current())
  }, [running, refresh])
  function toggle() {
    const clock = state.current
    if (clock.since !== null) {
      update()
      if (clock.since !== null) clock.offset += Math.max(0, Date.now() - clock.since)
      clock.since = null
      setRunning(false)
    } else {
      if (clock.complete) {
        clock.complete = false
        clock.offset = clock.seconds = 0
        setElapsed(0)
      }
      clock.since = Date.now()
      setRunning(true)
    }
  }
  function reset() {
    state.current = { offset: 0, since: null, seconds: 0, complete: false }
    setElapsed(0)
    setRunning(false)
  }
  return { elapsed, running, toggle, reset }
}

function Controls({ clock, disabled }: { clock: ReturnType<typeof useElapsedClock>; disabled?: boolean }) {
  return <div data-slot="timer-controls">
    <Button type="button" variant="secondary" size="icon-sm" disabled={disabled}
      aria-label={clock.running ? 'Pause timer' : 'Start timer'} onClick={clock.toggle}>
      {clock.running ? <Pause16Filled aria-hidden="true" /> : <Play16Filled aria-hidden="true" />}
    </Button>
    <Button type="button" variant="secondary" size="icon-sm" aria-label="Reset timer" onClick={clock.reset}><ArrowResetRegular aria-hidden="true" /></Button>
  </div>
}

export interface TimerProps extends ClockProps {
  /** @default 0 */
  initialSeconds?: number
  /** @default false */
  autoStart?: boolean
  /** @default false */
  countDown?: boolean
  onComplete?: () => void
  onTick?: (seconds: number) => void
  /** @default true */
  showControls?: boolean
  /** @default 'md' */
  size?: Size
}

export function Timer(props: TimerProps) {
  return <TimerDisplay key={String(whole(props.initialSeconds ?? 0)) + ':' + Boolean(props.countDown)} {...props} />
}
function TimerDisplay({ initialSeconds = 0, autoStart = false, countDown = false, onComplete, onTick, showControls = true,
  size = 'md', 'aria-label': label = 'Timer', ...appearance }: TimerProps) {
  const start = whole(initialSeconds)
  const reading = (elapsed: number) => countDown ? start - elapsed : start + elapsed
  const clock = useElapsedClock(autoStart, countDown ? start : undefined, elapsed => onTick?.(reading(elapsed)), onComplete)
  return <div {...appearance} data-slot="timer" data-size={size}>
    <span role="timer" aria-live="off" aria-label={label} data-slot="timer-reading" dir="ltr">{display(reading(clock.elapsed), true)}</span>
    {showControls && <Controls clock={clock} disabled={countDown && start === 0} />}
  </div>
}

export interface SimpleCountdownProps extends ClockProps {
  seconds: number
  onComplete?: () => void
  /** @default true */
  autoStart?: boolean
}
export function SimpleCountdown(props: SimpleCountdownProps) {
  return <SimpleDisplay key={String(whole(props.seconds)) + ':' + (props.autoStart ?? true)} {...props} />
}
function SimpleDisplay({ seconds, onComplete, autoStart = true, 'aria-label': label = 'Countdown', ...appearance }: SimpleCountdownProps) {
  const duration = whole(seconds)
  const clock = useElapsedClock(autoStart, duration, undefined, onComplete)
  return <span {...appearance} data-slot="simple-countdown" role="timer" aria-live="off" aria-label={label} dir="ltr">{display(duration - clock.elapsed)}</span>
}

export interface PomodoroTimerProps extends ClockProps {
  workMinutes?: number
  breakMinutes?: number
  longBreakMinutes?: number
  sessionsBeforeLongBreak?: number
  onSessionComplete?: (type: Phase) => void
}
const phaseNames = { work: 'Work', break: 'Break', longBreak: 'Long break' }
function phaseAt(elapsed: number, work: number, rest: number, longRest: number, sessions: number) {
  const shortCycles = (sessions - 1) * (work + rest)
  const offset = elapsed % (shortCycles + work + longRest)
  const last = offset >= shortCycles
  const within = last ? offset - shortCycles : offset % (work + rest)
  const mode: Phase = within < work ? 'work' : last ? 'longBreak' : 'break'
  return { mode, left: (mode === 'work' ? work : work + (last ? longRest : rest)) - within,
    session: last ? sessions : Math.floor(offset / (work + rest)) + 1 }
}
function minutes(value: number, fallback: number) {
  return Math.max(1, Math.round((Number.isFinite(value) ? value : fallback) * 60))
}
export function PomodoroTimer({ workMinutes = 25, breakMinutes = 5, longBreakMinutes = 15, sessionsBeforeLongBreak = 4,
  ...props }: PomodoroTimerProps) {
  const work = minutes(workMinutes, 25), rest = minutes(breakMinutes, 5), longRest = minutes(longBreakMinutes, 15)
  const sessions = Math.max(1, whole(sessionsBeforeLongBreak))
  return <PomodoroDisplay key={[work, rest, longRest, sessions].join(':')} work={work} rest={rest} longRest={longRest} sessions={sessions} {...props} />
}
function PomodoroDisplay({ work, rest, longRest, sessions, onSessionComplete, 'aria-label': label = 'Focus timer', ...appearance }:
  ClockProps & Pick<PomodoroTimerProps, 'onSessionComplete'> & { work: number; rest: number; longRest: number; sessions: number }) {
  const previous = useRef(0)
  const clock = useElapsedClock(false, undefined, elapsed => {
    if (onSessionComplete) {
      let boundary = previous.current
      while (boundary < elapsed) {
        const phase = phaseAt(boundary, work, rest, longRest, sessions)
        boundary += phase.left
        if (boundary <= elapsed) onSessionComplete(phase.mode)
      }
    }
    previous.current = elapsed
  })
  const phase = phaseAt(clock.elapsed, work, rest, longRest, sessions)
  return <div {...appearance} data-slot="pomodoro-timer">
    <Badge variant={phase.mode === 'work' ? 'secondary' : phase.mode === 'break' ? 'success' : 'info'} size="sm">{phaseNames[phase.mode]}</Badge>
    <span data-slot="timer-reading" role="timer" aria-live="off" aria-label={label} dir="ltr">{display(phase.left)}</span>
    <span data-slot="timer-session">Session {phase.session} / {sessions}</span>
    <Controls clock={{ ...clock, reset() { previous.current = 0; clock.reset() } }} />
  </div>
}
