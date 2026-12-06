import { useState, useEffect, CSSProperties } from 'react'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

export interface TimeAgoLabels {
  now?: string
  secondsAgo?: (n: number) => string
  minuteAgo?: string
  minutesAgo?: (n: number) => string
  hourAgo?: string
  hoursAgo?: (n: number) => string
  dayAgo?: string
  daysAgo?: (n: number) => string
  weekAgo?: string
  weeksAgo?: (n: number) => string
  monthAgo?: string
  monthsAgo?: (n: number) => string
  yearAgo?: string
  yearsAgo?: (n: number) => string
  // Future tense
  inSeconds?: (n: number) => string
  inMinute?: string
  inMinutes?: (n: number) => string
  inHour?: string
  inHours?: (n: number) => string
  inDay?: string
  inDays?: (n: number) => string
}

const DEFAULT_LABELS: Required<TimeAgoLabels> = {
  now: 'just now',
  secondsAgo: (n) => `${n}s ago`,
  minuteAgo: '1m ago',
  minutesAgo: (n) => `${n}m ago`,
  hourAgo: '1h ago',
  hoursAgo: (n) => `${n}h ago`,
  dayAgo: 'yesterday',
  daysAgo: (n) => `${n}d ago`,
  weekAgo: 'last week',
  weeksAgo: (n) => `${n}w ago`,
  monthAgo: 'last month',
  monthsAgo: (n) => `${n}mo ago`,
  yearAgo: 'last year',
  yearsAgo: (n) => `${n}y ago`,
  inSeconds: (n) => `in ${n}s`,
  inMinute: 'in 1m',
  inMinutes: (n) => `in ${n}m`,
  inHour: 'in 1h',
  inHours: (n) => `in ${n}h`,
  inDay: 'tomorrow',
  inDays: (n) => `in ${n}d`
}

type LabelPair = readonly [keyof TimeAgoLabels, keyof TimeAgoLabels]
interface TimeUnit {
  unit: Intl.RelativeTimeFormatUnit
  duration: number
  past: LabelPair
  future?: LabelPair
}

const UNITS: TimeUnit[] = [
  { unit: 'second', duration: SECOND, past: ['secondsAgo', 'secondsAgo'], future: ['inSeconds', 'inSeconds'] },
  { unit: 'minute', duration: MINUTE, past: ['minuteAgo', 'minutesAgo'], future: ['inMinute', 'inMinutes'] },
  { unit: 'hour', duration: HOUR, past: ['hourAgo', 'hoursAgo'], future: ['inHour', 'inHours'] },
  { unit: 'day', duration: DAY, past: ['dayAgo', 'daysAgo'], future: ['inDay', 'inDays'] },
  { unit: 'week', duration: WEEK, past: ['weekAgo', 'weeksAgo'] },
  { unit: 'month', duration: MONTH, past: ['monthAgo', 'monthsAgo'] },
  { unit: 'year', duration: YEAR, past: ['yearAgo', 'yearsAgo'] },
]

function relativeTime(timestamp: number, now: number) {
  const difference = timestamp - now
  if (difference < SECOND && difference > -10 * SECOND) {
    return { key: 'now' as const, unit: 'second' as const, value: 0, delay: difference + 10 * SECOND }
  }

  const future = difference > 0
  const distance = Math.abs(difference)
  let index = 0
  while (index + 1 < UNITS.length) {
    const next = UNITS[index + 1]
    if (distance < next.duration || (future && !next.future)) break
    index++
  }
  const bucket = UNITS[index]
  const count = Math.floor(distance / bucket.duration)
  const keys = future && bucket.future ? bucket.future : bucket.past
  // Future values decrease just after the boundary. Past values move at the
  // boundary, including the switch from four weeks to one 30-day month.
  const remainder = distance % bucket.duration
  const delay = future ? remainder + 1 : Math.min(
    bucket.duration - remainder,
    (UNITS[index + 1]?.duration ?? Infinity) - distance
  )
  return { key: keys[count === 1 ? 0 : 1], unit: bucket.unit, value: future ? count : -count, delay }
}

/** Format one relative timestamp. Supply a reference time in milliseconds for deterministic output. */
export function formatTimeAgo(date: Date | string | number, labels?: TimeAgoLabels, now = Date.now(), locale?: string): string {
  const timestamp = new Date(date).getTime()
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return ''
  const { key, unit, value } = relativeTime(timestamp, now)
  const label = labels?.[key] ?? (locale ? undefined : DEFAULT_LABELS[key])
  if (typeof label === 'function') return label(Math.abs(value))
  if (label !== undefined) return label
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(value, unit)
}

/** Refresh when the displayed unit changes, or at the supplied interval in milliseconds. */
export function useTimeAgo(date: Date | string | number, labels?: TimeAgoLabels, interval?: number, locale?: string): string {
  const timestamp = new Date(date).getTime()
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!Number.isFinite(timestamp)) return
    let timer: ReturnType<typeof setTimeout>
    function refresh() {
      const current = Date.now()
      setNow(current)
      const delay = interval !== undefined && Number.isFinite(interval) && interval > 0
        ? interval
        : relativeTime(timestamp, current).delay
      timer = setTimeout(refresh, Math.min(2_147_483_647, Math.max(1, delay)))
    }
    refresh()
    return () => clearTimeout(timer)
  }, [timestamp, interval])

  return formatTimeAgo(timestamp, labels, now, locale)
}

export interface TimeAgoProps {
  /** Target date, ISO string, or Unix timestamp in milliseconds. */
  date: Date | string | number
  /** Override individual past, present, or future labels. */
  labels?: TimeAgoLabels
  /** BCP 47 language tag for the relative label and absolute title. */
  locale?: string
  /** Refresh cadence in milliseconds. By default the next label change schedules the update. */
  interval?: number
  /** Include the exact local date and time in the native title. */
  showTitle?: boolean
  className?: string
  style?: CSSProperties
}

export function TimeAgo({ date, labels, locale, interval, showTitle = true, className, style }: TimeAgoProps) {
  const instant = new Date(date)
  const text = useTimeAgo(instant, labels, interval, locale)
  if (!Number.isFinite(instant.getTime())) return null

  return (
    <time
      dateTime={instant.toISOString()}
      lang={locale}
      title={showTitle ? instant.toLocaleString(locale) : undefined}
      className={className}
      style={style}
    >
      {text}
    </time>
  )
}
