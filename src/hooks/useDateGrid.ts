import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useBrowserLayoutEffect } from './useOverlayPosition'

export function localDateKey(date: Date) {
  const pad = (value: number, size = 2) => String(value).padStart(size, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function sameDay(a: Date, b: Date) {
  return localDateKey(a) === localDateKey(b)
}

export function outsideDates(date: Date, minDate?: Date, maxDate?: Date) {
  const key = localDateKey(date)
  return (minDate !== undefined && key < localDateKey(minDate)) || (maxDate !== undefined && key > localDateKey(maxDate))
}

export function clampDay(date: Date, minDate?: Date, maxDate?: Date) {
  if (minDate && localDateKey(date) < localDateKey(minDate)) return minDate
  if (maxDate && localDateKey(date) > localDateKey(maxDate)) return maxDate
  return date
}

export function shiftMonth(date: Date, by: number) {
  const next = new Date(date.getFullYear(), date.getMonth() + by, 1)
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  next.setDate(Math.min(date.getDate(), lastDay))
  return next
}

export function monthOutOfBounds(date: Date, minDate?: Date, maxDate?: Date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  return (minDate !== undefined && localDateKey(new Date(year, month + 1, 0)) < localDateKey(minDate)) ||
    (maxDate !== undefined && localDateKey(new Date(year, month, 1)) > localDateKey(maxDate))
}

export function weekdayLabels(locale: string, weekStartsOn: number, width: 'short' | 'narrow') {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2024, 0, 7 + weekStartsOn + index)
    return {
      visible: date.toLocaleDateString(locale, { weekday: width }),
      full: date.toLocaleDateString(locale, { weekday: 'long' })
    }
  })
}

export const fullDateOptions = { dateStyle: 'full' } as const

interface DateGridOptions {
  dates: Date[]
  preferred: Date
  onNavigate: (date: Date) => void
  weekStartsOn: number
  locale: string
  minDate?: Date
  maxDate?: Date
  focusOnMount?: boolean
}

export function useDateGrid({ dates, preferred, onNavigate, weekStartsOn, locale, minDate, maxDate, focusOnMount }: DateGridOptions) {
  const ref = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string>()
  const [active, setActive] = useState<string>()
  const enabled = dates.filter(date => !outsideDates(date, minDate, maxDate))
  const tabStop = enabled.find(date => localDateKey(date) === active)
    ?? enabled.find(date => sameDay(date, preferred))
    ?? enabled[0]
  const key = tabStop && localDateKey(tabStop)

  function focusByKey(value: string) {
    const target = ref.current?.querySelector<HTMLElement>(`[data-forge-date="${value}"]`)
    target?.focus({ preventScroll: true })
    return target
  }

  useBrowserLayoutEffect(() => {
    if (pendingFocus.current && focusByKey(pendingFocus.current)) pendingFocus.current = undefined
  })

  const initialKey = useRef(key)
  useEffect(() => {
    if (!focusOnMount || !initialKey.current) return
    const frame = requestAnimationFrame(() => {
      if (initialKey.current) focusByKey(initialKey.current)
    })
    return () => cancelAnimationFrame(frame)
  }, [focusOnMount])

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    let next = new Date(date)
    const rtl = event.currentTarget.ownerDocument.defaultView?.getComputedStyle(event.currentTarget).direction === 'rtl'
    const dayIndex = (date.getDay() - weekStartsOn + 7) % 7
    switch (event.key) {
      case 'ArrowLeft': next.setDate(next.getDate() + (rtl ? 1 : -1)); break
      case 'ArrowRight': next.setDate(next.getDate() + (rtl ? -1 : 1)); break
      case 'ArrowUp': next.setDate(next.getDate() - 7); break
      case 'ArrowDown': next.setDate(next.getDate() + 7); break
      case 'Home': next.setDate(next.getDate() - dayIndex); break
      case 'End': next.setDate(next.getDate() + 6 - dayIndex); break
      case 'PageUp': next = shiftMonth(next, event.shiftKey ? -12 : -1); break
      case 'PageDown': next = shiftMonth(next, event.shiftKey ? 12 : 1); break
      default: return
    }
    event.preventDefault()
    next = clampDay(next, minDate, maxDate)
    if (outsideDates(next, minDate, maxDate)) return
    const nextKey = localDateKey(next)
    setActive(nextKey)
    const isPageKey = event.key === 'PageUp' || event.key === 'PageDown'
    const switchMonth = isPageKey && (next.getMonth() !== date.getMonth() || next.getFullYear() !== date.getFullYear())
    if (!switchMonth && focusByKey(nextKey)) return
    pendingFocus.current = nextKey
    onNavigate(next)
  }

  return {
    ref,
    dayProps(date: Date) {
      const dateKey = localDateKey(date)
      return {
        type: 'button' as const,
        tabIndex: dateKey === key ? 0 : -1,
        'data-forge-date': dateKey,
        'aria-label': date.toLocaleDateString(locale, fullDateOptions),
        onFocus: () => setActive(dateKey),
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => onKeyDown(event, date)
      }
    }
  }
}
