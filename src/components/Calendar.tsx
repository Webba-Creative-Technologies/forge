import { useState, useMemo, useRef, useEffect, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useInteractionState } from '../hooks/useInteractionState'
import { DateCalendar, type DateCalendarProps } from './DateCalendar'
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
  Calendar20Regular,
  CalendarWeekNumbers20Regular,
  List20Regular,
  Clock20Regular,
  Location20Regular,
  Link20Regular,
  People20Regular
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Pills } from './Tabs'
import '../styles/event-calendar.css'
import { Z_INDEX } from '../constants'
import { clampDay, localDateKey, monthOutOfBounds, outsideDates, sameDay, shiftMonth, useDateGrid, weekdayLabels } from '../hooks/useDateGrid'

// EVENT HOVER CARD (Rich tooltip for events)
interface EventHoverCardProps {
  event: CalendarEvent
  color: string
  children: ReactNode
  position?: 'top' | 'bottom'
}

function EventHoverCard({ event, color, children, position = 'bottom' }: EventHoverCardProps) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, actualPosition: position })
  const triggerRef = useRef<HTMLDivElement>(null)
  const showTimeoutRef = useRef<NodeJS.Timeout>()
  const hideTimeoutRef = useRef<NodeJS.Timeout>()
  const eventColor = event.color || color

  const show = () => {
    // Annuler le hide si on revient
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current)

    showTimeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        const windowWidth = window.innerWidth
        const windowHeight = window.innerHeight
        const cardWidth = Math.min(280, windowWidth - 32)
        const cardHeight = 200 // estimation

        // Calcul position horizontale - centré sur l'élément
        let left = rect.left + rect.width / 2

        // Eviter de sortir de l'écran horizontalement
        if (left - cardWidth / 2 < 16) {
          left = cardWidth / 2 + 16
        } else if (left + cardWidth / 2 > windowWidth - 16) {
          left = windowWidth - cardWidth / 2 - 16
        }

        // Calcul position verticale
        let actualPosition = position
        let top: number

        if (position === 'bottom') {
          top = rect.bottom + 8
          // Si dépasse en bas, mettre en haut
          if (top + cardHeight > windowHeight - 16) {
            top = rect.top - 8
            actualPosition = 'top'
          }
        } else {
          top = rect.top - 8
          // Si dépasse en haut, mettre en bas
          if (top - cardHeight < 16) {
            top = rect.bottom + 8
            actualPosition = 'bottom'
          }
        }

        setCoords({ top, left, actualPosition })
        setOpen(true)
      }
    }, 400)
  }

  const hide = () => {
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current)
    // Délai avant de fermer pour permettre d'aller sur le tooltip
    hideTimeoutRef.current = setTimeout(() => {
      setOpen(false)
    }, 150)
  }

  const cancelHide = () => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
  }

  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current)
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
    }
  }, [])

  // Extraire les infos additionnelles du data
  const description = event.data?.description as string | undefined
  const location = event.data?.location as string | undefined
  const meetingLink = event.data?.meetingLink as string | undefined
  const participants = event.data?.participants as { name: string }[] | undefined

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={event => {
          if (!open || event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
        }}
      >
        {children}
      </div>

      {open && createPortal(
        <div
          onMouseEnter={cancelHide}
          onMouseLeave={hide}
          className="animate-fadeIn"
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            transform: coords.actualPosition === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
            zIndex: Z_INDEX.max,
            width: 'min(280px, calc(100vw - 32px))',
            boxSizing: 'border-box',
            overflowWrap: 'anywhere',
            backgroundColor: 'var(--bg-dropdown)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-popover)',
            padding: '0.875rem',
            display: 'flex',
            gap: '0.75rem'
          }}
        >
          {/* Barre de couleur DANS la div */}
          <div style={{
            width: 4,
            borderRadius: 'var(--radius-xs)',
            backgroundColor: eventColor,
            flexShrink: 0
          }} />

          {/* Contenu */}
          <div style={{ flex: 1 }}>
            {/* Titre */}
            <div style={{
              fontSize: '0.9375rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '0.625rem'
            }}>
              {event.title}
            </div>

            {/* Heure */}
            {event.time && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem'
              }}>
                <Clock20Regular style={{ fontSize: 16, color: 'var(--text-muted)' }} />
                {event.time}
              </div>
            )}

            {/* Lieu */}
            {location && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem'
              }}>
                <Location20Regular style={{ fontSize: 16, color: 'var(--text-muted)' }} />
                {location}
              </div>
            )}

            {/* Lien visio */}
            {meetingLink && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.8125rem',
                color: eventColor,
                marginBottom: '0.5rem'
              }}>
                <Link20Regular style={{ fontSize: 16 }} />
                Meeting link
              </div>
            )}

            {/* Participants */}
            {participants && participants.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem'
              }}>
                <People20Regular style={{ fontSize: 16, color: 'var(--text-muted)' }} />
                {participants.length} participant{participants.length > 1 ? 's' : ''}
              </div>
            )}

            {/* Description */}
            {description && (
              <div style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                marginTop: '0.75rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-subtle)',
                lineHeight: 1.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical'
              }}>
                {description}
              </div>
            )}

            {/* Date (if not same day) */}
            {event.date && (
              <div style={{
                fontSize: '0.6875rem',
                color: 'var(--text-muted)',
                marginTop: '0.625rem',
                opacity: 0.8
              }}>
                {new Date(event.date).toLocaleDateString('en-US', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                })}
              </div>
            )}
          </div>
        </div>, document.body
      )}
    </>
  )
}

// CALENDAR DAY CELL (with hover/selected states)
interface CalendarDayCellProps {
  date: Date
  control: DayControl
  disabled: boolean
  isToday: boolean
  isSelected: boolean
  isCurrentMonth: boolean
  events: CalendarEvent[]
  color: string
  onClick: () => void
  onDoubleClick?: () => void
  renderEvent?: (event: CalendarEvent) => ReactNode
  renderDayContent?: (date: Date, events: CalendarEvent[]) => ReactNode
  onEventClick?: (event: CalendarEvent) => void
}

function EventChip({ event, color, onEventClick }: Pick<CalendarDayCellProps, 'color' | 'onEventClick'> & { event: CalendarEvent }) {
  const Tag = onEventClick ? 'button' : 'div'
  return <EventHoverCard event={event} color={color}>
    <Tag className="forge-event-chip" aria-label={onEventClick ? [event.time, event.title].filter(Boolean).join(' ') : undefined} type={onEventClick ? 'button' : undefined}
      style={{ '--event-color': event.color || color } as CSSProperties}
      onClick={onEventClick ? e => { e.stopPropagation(); onEventClick(event) } : undefined}>
      {event.time && <span className="forge-event-time">{event.time} </span>}
      <span>{event.title}</span>
    </Tag>
  </EventHoverCard>
}

function CalendarDayCell({ date, control, disabled, isToday, isSelected, isCurrentMonth, events, color,
  onClick, onDoubleClick, renderEvent, renderDayContent, onEventClick }: CalendarDayCellProps) {
  return <div role="gridcell" aria-selected={isSelected} data-outside={!isCurrentMonth || undefined}
    className="forge-event-month-day" onClick={disabled ? undefined : onClick} onDoubleClick={disabled ? undefined : onDoubleClick}>
    <button {...control} aria-description={events.length ? events.map(event => event.title).join(', ') : undefined} className="forge-event-day-number" disabled={disabled} aria-current={isToday ? 'date' : undefined}>
      {date.getDate()}
    </button>
    {!renderDayContent && !renderEvent && events.length > 0 && <div className="forge-event-markers" aria-hidden="true">
      {events.slice(0, 3).map(event => <i key={event.id} style={{ backgroundColor: event.color || color }} />)}
      {events.length > 3 && <span>+</span>}
    </div>}
    {renderDayContent ? renderDayContent(date, events) : <div className="forge-event-month-items" data-default={!renderEvent || undefined}>
      {events.slice(0, 3).map(event => renderEvent ? renderEvent(event) : <EventChip key={event.id} {...{ event, color, onEventClick }} />)}
      {events.length > 3 && <span className="forge-event-more">+{events.length - 3}<span> more</span></span>}
    </div>}
  </div>
}

interface WeekDayCellProps {
  date: Date
  control: DayControl
  disabled: boolean
  isToday: boolean
  isSelected: boolean
  events: CalendarEvent[]
  color: string
  locale: string
  onClick: () => void
  renderEvent?: (event: CalendarEvent) => ReactNode
  onEventClick?: (event: CalendarEvent) => void
}

function WeekDayCell({ date, control, disabled, isToday, isSelected, events, color, locale, onClick, renderEvent, onEventClick }: WeekDayCellProps) {
  return <div role="gridcell" aria-selected={isSelected} className="forge-event-week-day" onClick={disabled ? undefined : onClick}>
    <div className="forge-event-week-label">
      <span>{date.toLocaleDateString(locale, { weekday: 'short' })}</span>
      <button {...control} className="forge-event-day-number" disabled={disabled} aria-current={isToday ? 'date' : undefined}>{date.getDate()}</button>
    </div>
    <div className="forge-event-week-items">
      {events.map(event => renderEvent ? renderEvent(event) : <EventChip key={event.id} {...{ event, color, onEventClick }} />)}
    </div>
  </div>
}

interface AgendaItemProps {
  event: CalendarEvent
  color: string
  onClick?: () => void
  index: number
}

function AgendaItem({ event, color, onClick, index }: AgendaItemProps) {
  const { hovered: isHovered, bind } = useInteractionState()
  const eventColor = event.color || color
  const EventItem = onClick ? 'button' : 'div'

  // Extraire les infos additionnelles du data
  const location = event.data?.location as string | undefined
  const description = event.data?.description as string | undefined

  return (
    <EventHoverCard event={event} color={color} position="top">
      <EventItem
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        {...bind}
        className="animate-fadeIn"
        style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: '0.75rem',
          padding: '0.75rem',
          border: 'none',
          width: '100%',
          textAlign: 'start',
          backgroundColor: isHovered ? 'var(--bg-hover)' : 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-md)',
          cursor: onClick ? 'pointer' : 'inherit',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          animationDelay: `${index * 50}ms`,
          animationFillMode: 'backwards',
          overflow: 'hidden'
        }}
      >
        {/* Color bar inside */}
        <span aria-hidden="true" style={{
          width: 4,
          borderRadius: 'var(--radius-xs)',
          backgroundColor: eventColor,
          flexShrink: 0,
          marginLeft: -4
        }} />

        {event.icon && (
          <span style={{ color: eventColor, display: 'flex', alignItems: 'center' }}>
            {event.icon}
          </span>
        )}
        <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <span style={{ display: 'block',
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            {event.title}
          </span>
          <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
            {event.time && (
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)'
              }}>
                {event.time}
              </span>
            )}
            {location && (
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}>
                <Location20Regular style={{ fontSize: 12 }} />
                {location}
              </span>
            )}
          </span>
          {description && (
            <span style={{ display: 'block',
              fontSize: '0.6875rem',
              color: 'var(--text-muted)',
              marginTop: 4,
              opacity: 0.8,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {description}
            </span>
          )}
        </span>
      </EventItem>
    </EventHoverCard>
  )
}

// TYPES
export interface CalendarEvent {
  id: string
  title: string
  date: Date | string
  endDate?: Date | string
  color?: string
  icon?: ReactNode
  allDay?: boolean
  time?: string
  data?: Record<string, unknown>
}

function calendarEventDate(date: Date | string) {
  if (typeof date !== 'string') return date
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(date)
}

type DayControl = ReturnType<ReturnType<typeof useDateGrid>['dayProps']>

type ViewMode = 'month' | 'week' | 'agenda'

// CALENDAR
export interface EventCalendarProps {
  events?: CalendarEvent[]
  selectedDate?: Date
  onDateSelect?: (date: Date) => void
  onEventClick?: (event: CalendarEvent) => void
  onDateDoubleClick?: (date: Date) => void
  defaultView?: ViewMode
  showViewToggle?: boolean
  showNavigation?: boolean
  minDate?: Date
  maxDate?: Date
  weekStartsOn?: 0 | 1 // 0 = Sunday, 1 = Monday
  locale?: string
  renderEvent?: (event: CalendarEvent) => ReactNode
  renderDayContent?: (date: Date, events: CalendarEvent[]) => ReactNode
  color?: string
  className?: string
  style?: React.CSSProperties
}

export type CalendarProps = EventCalendarProps | (DateCalendarProps & { mode: 'single' | 'multiple' | 'range' })

export function Calendar(props: CalendarProps) {
  if ('mode' in props) return <DateCalendar {...props} />
  return <EventCalendar {...props} />
}

export function EventCalendar({
  events = [],
  selectedDate,
  onDateSelect,
  onEventClick,
  onDateDoubleClick,
  defaultView = 'month',
  showViewToggle = true,
  showNavigation = true,
  minDate,
  maxDate,
  weekStartsOn = 1,
  locale = 'en-US',
  renderEvent,
  renderDayContent,
  color = 'var(--brand-primary)',
  className,
  style
}: EventCalendarProps) {
  const [currentDate, setCurrentDate] = useState(() => clampDay(selectedDate ?? new Date(), minDate, maxDate))
  const [viewMode, setViewMode] = useState<ViewMode>(defaultView)
  const [internalSelectedDate, setInternalSelectedDate] = useState<Date | null>(null)

  const selected = selectedDate || internalSelectedDate

  // Navigation
  const shiftPeriod = (direction: -1 | 1) => {
    if (viewMode === 'month') return shiftMonth(currentDate, direction)
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + direction * (viewMode === 'agenda' ? 14 : 7))
    return newDate
  }

  const previous = shiftPeriod(-1)
  const next = shiftPeriod(1)
  const goToToday = () => {
    setCurrentDate(clampDay(new Date(), minDate, maxDate))
  }

  // Format helpers
  const formatMonth = (date: Date) => {
    return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  }

  const formatPeriodRange = (date: Date) => {
    const start = viewMode === 'agenda' ? date : getWeekStart(date)
    const end = new Date(start)
    end.setDate(end.getDate() + (viewMode === 'agenda' ? 13 : 6))
    const formatter = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    return `${formatter.format(start)} – ${formatter.format(end)}`
  }

  // Get week start
  const getWeekStart = (date: Date) => {
    const d = new Date(date)
    const day = d.getDay()
    const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn
    d.setDate(d.getDate() - diff)
    return d
  }

  const periodOutOfBounds = (date: Date) => {
    if (viewMode === 'month') return monthOutOfBounds(date, minDate, maxDate)
    const first = viewMode === 'agenda' ? date : getWeekStart(date)
    const last = new Date(first)
    last.setDate(last.getDate() + (viewMode === 'agenda' ? 13 : 6))
    return Boolean((minDate && localDateKey(last) < localDateKey(minDate)) ||
      (maxDate && localDateKey(first) > localDateKey(maxDate)))
  }

  // Get days for month view
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    const days: Date[] = []

    // Days from previous month
    const firstDayOfWeek = firstDay.getDay()
    const daysFromPrev = (firstDayOfWeek - weekStartsOn + 7) % 7
    for (let i = daysFromPrev - 1; i >= 0; i--) {
      const d = new Date(year, month, -i)
      days.push(d)
    }

    // Days of current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i))
    }

    // Days from next month to complete grid
    const remaining = 42 - days.length // 6 rows * 7 days
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i))
    }

    return days
  }, [currentDate, weekStartsOn])

  // Get days for week view
  const weekDays = useMemo(() => {
    const start = getWeekStart(currentDate)
    const days: Date[] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      days.push(d)
    }
    return days
  }, [currentDate, weekStartsOn])
  const dates = viewMode === 'month' ? monthDays : weekDays
  const grid = useDateGrid({ dates, preferred: selected ?? currentDate, onNavigate: setCurrentDate, weekStartsOn, locale, minDate, maxDate })

  // Get events for a specific date
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    return events.filter(event => {
      return sameDay(calendarEventDate(event.date), date)
    })
  }

  // Check if date is today
  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Check if date is selected
  const isSelected = (date: Date) => {
    if (!selected) return false
    return (
      date.getDate() === selected.getDate() &&
      date.getMonth() === selected.getMonth() &&
      date.getFullYear() === selected.getFullYear()
    )
  }

  // Check if date is in current month
  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  // Handle date click
  const handleDateClick = (date: Date) => {
    if (outsideDates(date, minDate, maxDate)) return
    setInternalSelectedDate(date)
    onDateSelect?.(date)
  }

  // Day names
  const detailDate = selected && monthDays.some(day => sameDay(day, selected)) ? selected : currentDate
  const dayNames = weekdayLabels(locale, weekStartsOn, 'short')


  return (
    <div data-slot="event-calendar" className={className} style={{
      ...({ '--event-accent': color, '--event-on-accent': color === 'var(--brand-primary)' ? 'var(--brand-on-primary)' : 'white' } as CSSProperties),
      backgroundColor: 'var(--bg-secondary)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      color: 'var(--text-primary)',
      ...style
    }}>
      {/* Header */}
      <div className="forge-event-toolbar">
        {/* Navigation */}
        {showNavigation && (
          <div className="forge-event-navigation">
            <Button variant="ghost"
              type="button"
              icon={<ChevronLeft20Regular />}
              onClick={() => setCurrentDate(clampDay(previous, minDate, maxDate))}
              disabled={periodOutOfBounds(previous)}
              size="icon-sm"
              aria-label={viewMode === 'month' ? 'Previous month' : viewMode === 'week' ? 'Previous week' : 'Previous agenda period'}
            />

            <span aria-live="polite">
              {viewMode === 'month' ? formatMonth(currentDate) : formatPeriodRange(currentDate)}
            </span>

            <Button variant="ghost"
              type="button"
              icon={<ChevronRight20Regular />}
              onClick={() => setCurrentDate(clampDay(next, minDate, maxDate))}
              disabled={periodOutOfBounds(next)}
              size="icon-sm"
              aria-label={viewMode === 'month' ? 'Next month' : viewMode === 'week' ? 'Next week' : 'Next agenda period'}
            />

          </div>
        )}

        {/* Calendar actions */}
        <div className="forge-event-actions">
          {showNavigation && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={goToToday}
            >
              Today
            </Button>
          )}
          {showViewToggle && (
            <Pills mode="track" aria-label="Calendar view"
              options={[
                { id: 'month', icon: <Calendar20Regular />, label: 'Month' },
                { id: 'week', icon: <CalendarWeekNumbers20Regular />, label: 'Week' },
                { id: 'agenda', icon: <List20Regular />, label: 'Agenda' }
              ]}
              value={viewMode}
              onValueChange={(v) => setViewMode(v as ViewMode)}
            />
          )}
        </div>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <div ref={grid.ref} role="grid" aria-label={formatMonth(currentDate)} style={{ padding: '0.5rem' }}>
          {/* Day names header */}
          <div role="row" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 2,
            marginBottom: 4
          }}>
            {dayNames.map(day => (
              <div
                key={day.full}
                role="columnheader"
                aria-label={day.full}
                style={{
                  paddingBlock: '0.5rem',
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase'
                }}
              >
                {day.visible}
              </div>
            ))}
          </div>

          {/* Days grid */}
          {Array.from({ length: 6 }, (_, week) => (
          <div role="row" key={week} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 2,
            marginBottom: 2
          }}>
            {monthDays.slice(week * 7, week * 7 + 7).map(date => (
              <CalendarDayCell
                key={localDateKey(date)}
                date={date}
                control={grid.dayProps(date)}
                disabled={outsideDates(date, minDate, maxDate)}
                isToday={isToday(date)}
                isSelected={isSelected(date)}
                isCurrentMonth={isCurrentMonth(date)}
                events={getEventsForDate(date)}
                color={color}
                onClick={() => handleDateClick(date)}
                onDoubleClick={() => onDateDoubleClick?.(date)}
                renderEvent={renderEvent}
                renderDayContent={renderDayContent}
                onEventClick={onEventClick}
              />
            ))}
          </div>
          ))}
        </div>
      )}

      {viewMode === 'month' && !renderDayContent && !renderEvent && getEventsForDate(detailDate).length > 0 && (
        <div className="forge-event-day-details">
          <strong>{detailDate.toLocaleDateString(locale, { weekday: 'long', month: 'short', day: 'numeric' })}</strong>
          {getEventsForDate(detailDate).map(event => <EventChip key={event.id} {...{ event, color, onEventClick }} />)}
        </div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div ref={grid.ref} role="grid" aria-label={formatPeriodRange(currentDate)} style={{ padding: '0.5rem' }}>
          <div role="row" className="forge-event-week">
            {weekDays.map(date => (
              <WeekDayCell
                key={localDateKey(date)}
                date={date}
                control={grid.dayProps(date)}
                disabled={outsideDates(date, minDate, maxDate)}
                isToday={isToday(date)}
                isSelected={isSelected(date)}
                events={getEventsForDate(date)}
                color={color}
                locale={locale}
                onClick={() => handleDateClick(date)}
                renderEvent={renderEvent}
                onEventClick={onEventClick}
              />
            ))}
          </div>
        </div>
      )}

      {/* Agenda View */}
      {viewMode === 'agenda' && (
        <div style={{ padding: '1rem' }}>
          {(() => {
            // Group events by date for next 14 days
            const upcoming: { date: Date; events: CalendarEvent[] }[] = []
            const start = currentDate

            for (let i = 0; i < 14; i++) {
              const date = new Date(start)
              date.setDate(date.getDate() + i)
              if (outsideDates(date, minDate, maxDate)) continue
              const dayEvents = getEventsForDate(date)
              if (dayEvents.length > 0) {
                upcoming.push({ date, events: dayEvents })
              }
            }

            if (upcoming.length === 0) {
              return (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem 0.75rem',
                  color: 'var(--text-muted)'
                }}>
                  <Calendar20Regular style={{ fontSize: 40, marginBottom: '1rem', opacity: 0.5 }} />
                  <p>No events in the next 14 days</p>
                </div>
              )
            }

            let eventIndex = 0
            return upcoming.map(({ date, events: dayEvents }) => (
              <div key={date.toISOString()} className="animate-fadeIn" style={{ marginBottom: '1.5rem' }}>
                {/* Date header */}
                <div style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: isToday(date) ? color : 'var(--text-muted)',
                  marginBottom: '0.75rem',
                  textTransform: 'capitalize'
                }}>
                  {isToday(date) ? "Today" : date.toLocaleDateString(locale, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </div>

                {/* Events list */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}>
                  {dayEvents.map(event => {
                    const idx = eventIndex++
                    return (
                      <AgendaItem
                        key={event.id}
                        event={event}
                        color={color}
                        onClick={onEventClick ? () => onEventClick(event) : undefined}
                        index={idx}
                      />
                    )
                  })}
                </div>
              </div>
            ))
          })()}
        </div>
      )}

      {/* CSS for mobile */}
      <style>{`
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
        }
      `}</style>
    </div>
  )
}

// MINI CALENDAR DAY
interface MiniCalendarDayProps {
  date: Date
  control: DayControl
  disabled: boolean
  isToday: boolean
  isSelected: boolean
  isCurrentMonth: boolean
  hasEvent: boolean
  color: string
  onClick: () => void
  index: number
}

function MiniCalendarDay({
  date,
  control,
  disabled,
  isToday,
  isSelected,
  isCurrentMonth,
  hasEvent,
  color,
  onClick,
  index
}: MiniCalendarDayProps) {
  const { hovered: isHovered, bind } = useInteractionState()

  return (
    <div role="gridcell" aria-selected={isSelected}>
    <button
      {...control}
      disabled={disabled}
      aria-current={isToday ? 'date' : undefined}
      onClick={onClick}
      {...bind}
      className="animate-fadeIn"
      style={{
        width: 'min(36px, 100%)',
        height: 36,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isSelected
          ? (color === 'var(--brand-primary)' ? 'var(--brand-fill)' : color)
          : isToday
            ? `color-mix(in srgb, ${color} 13%, transparent)`
            : isHovered && isCurrentMonth
              ? 'var(--bg-tertiary)'
              : 'transparent',
        border: 'none',
        color: isSelected
          ? (color === 'var(--brand-primary)' ? 'var(--brand-on-primary)' : 'white')
          : isToday
            ? (color === 'var(--brand-primary)' ? 'var(--brand-text)' : 'var(--text-primary)')
            : isCurrentMonth
              ? 'var(--text-primary)'
              : 'var(--text-muted)',
        fontSize: '0.8125rem',
        fontWeight: isToday || isSelected ? 600 : 400,
        cursor: disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        opacity: disabled ? 0.5 : 1,
        outlineColor: 'var(--focus-ring)',
        outlineOffset: 2,
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered && !isSelected ? 'scale(1.1)' : 'scale(1)',
        boxShadow: isSelected ? `0 0 0 2px color-mix(in srgb, ${color} 27%, transparent)` : 'none',
        animationDelay: `${index * 10}ms`,
        animationFillMode: 'backwards'
      }}
    >
      {date.getDate()}
      {hasEvent && !isSelected && (
        <span
          className="animate-scaleIn"
          style={{
            position: 'absolute',
            bottom: 4,
            width: 4,
            height: 4,
            borderRadius: 'var(--radius-xs)',
            backgroundColor: color
          }}
        />
      )}
    </button>
    </div>
  )
}

// MINI CALENDAR (for date pickers, sidebars)
interface MiniCalendarProps {
  selectedDate?: Date
  onDateSelect?: (date: Date) => void
  events?: { date: Date | string; color?: string }[]
  minDate?: Date
  maxDate?: Date
  weekStartsOn?: 0 | 1
  locale?: string
  color?: string
}

export function MiniCalendar({
  selectedDate,
  onDateSelect,
  events = [],
  minDate,
  maxDate,
  weekStartsOn = 1,
  locale = 'en-US',
  color = 'var(--brand-primary)'
}: MiniCalendarProps) {
  const [currentDate, setCurrentDate] = useState(() => clampDay(selectedDate ?? new Date(), minDate, maxDate))
  const previous = shiftMonth(currentDate, -1)
  const next = shiftMonth(currentDate, 1)
  const monthLabel = currentDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' })

  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const days: Date[] = []

    const firstDayOfWeek = firstDay.getDay()
    const daysFromPrev = (firstDayOfWeek - weekStartsOn + 7) % 7
    for (let i = daysFromPrev - 1; i >= 0; i--) {
      days.push(new Date(year, month, -i))
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i))
    }

    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i))
    }

    return days
  }, [currentDate, weekStartsOn])

  const dayNames = weekdayLabels(locale, weekStartsOn, 'narrow')
  const grid = useDateGrid({ dates: monthDays, preferred: selectedDate ?? currentDate, onNavigate: setCurrentDate, weekStartsOn, locale, minDate, maxDate })

  const hasEvent = (date: Date) => {
    return events.some(event => sameDay(calendarEventDate(event.date), date))
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date: Date) => {
    if (!selectedDate) return false
    return date.toDateString() === selectedDate.toDateString()
  }

  return (
    <div style={{ width: 280, maxWidth: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.75rem'
      }}>
        <Button variant="ghost"
          type="button"
          icon={<ChevronLeft20Regular />}
          onClick={() => setCurrentDate(clampDay(previous, minDate, maxDate))}
          disabled={monthOutOfBounds(previous, minDate, maxDate)}
          size="icon-xs"
          aria-label="Previous month"
        />
        <span aria-live="polite" style={{
          fontSize: '0.875rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          textTransform: 'capitalize'
        }}>
          {monthLabel}
        </span>
        <Button variant="ghost"
          type="button"
          icon={<ChevronRight20Regular />}
          onClick={() => setCurrentDate(clampDay(next, minDate, maxDate))}
          disabled={monthOutOfBounds(next, minDate, maxDate)}
          size="icon-xs"
          aria-label="Next month"
        />
      </div>

      {/* Days grid */}
      <div role="grid" ref={grid.ref} aria-label={monthLabel}>
      <div role="row" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gap: 2
      }}>
        {/* Day names */}
        {dayNames.map(day => (
          <div
            role="columnheader"
            key={day.full}
            aria-label={day.full}
            style={{
              padding: '0.375rem',
              textAlign: 'center',
              fontSize: '0.6875rem',
              fontWeight: 500,
              color: 'var(--text-muted)'
            }}
          >
            {day.visible}
          </div>
        ))}

      </div>
        {Array.from({ length: 6 }, (_, week) => (
        <div role="row" key={week} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 2, marginTop: 2 }}>
        {monthDays.slice(week * 7, week * 7 + 7).map((date, i) => (
          <MiniCalendarDay
            key={localDateKey(date)}
            date={date}
            control={grid.dayProps(date)}
            disabled={outsideDates(date, minDate, maxDate)}
            isToday={isToday(date)}
            isSelected={isSelected(date)}
            isCurrentMonth={date.getMonth() === currentDate.getMonth()}
            hasEvent={hasEvent(date)}
            color={color}
            onClick={() => onDateSelect?.(date)}
            index={week * 7 + i}
          />
        ))}
        </div>
        ))}
      </div>
    </div>
  )
}
