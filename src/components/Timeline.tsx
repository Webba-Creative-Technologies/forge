import { type CSSProperties, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Checkmark12Regular } from '@fluentui/react-icons'
import { Avatar } from './Avatar'
import { Card } from './Card'
import { Link } from './Typography'
import '../styles/timeline.css'

export interface TimelineItem {
  id: string
  title: string
  description?: ReactNode
  date?: string
  time?: string
  /** Machine-readable date or instant for the visible date and time. */
  dateTime?: string
  icon?: ReactNode
  color?: string
  status?: 'completed' | 'current' | 'upcoming'
  actions?: ReactNode
  onClick?: () => void
}

export interface TimelineProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children' | 'color'> {
  items: TimelineItem[]
  variant?: 'default' | 'compact' | 'alternate'
  showConnector?: boolean
  color?: string
}

const independentControl = 'button,a[href],input,select,textarea,label,summary,[contenteditable="true"],[role="button"],[role="link"],[tabindex]:not([tabindex="-1"])'

export function Timeline({ items, variant = 'default', showConnector = true, color = 'var(--brand-primary)', ...props }: TimelineProps) {
  return (
    <ol role="list" {...props} data-slot="timeline" data-variant={variant}>
      {items.map((item, index) => {
        const content = <>
          <div className="forge-timeline-heading">
            <div className="forge-timeline-title">
              {item.onClick
                ? <Link type="button" variant="muted" onClick={item.onClick} style={{ font: 'inherit', color: 'inherit', textAlign: 'inherit' }}>{item.title}</Link>
                : item.title}
            </div>
            {(item.date || item.time) && (
              <span className="forge-timeline-date">
                <EventTime dateTime={item.dateTime}>{[item.date, item.time].filter(Boolean).join(' · ')}</EventTime>
              </span>
            )}
          </div>
          {item.description != null && typeof item.description !== 'boolean' && <div className="forge-timeline-description">{item.description}</div>}
          {item.actions && <div className="forge-timeline-actions">{item.actions}</div>}
        </>

        return (
          <li key={item.id} data-slot="timeline-item" data-status={item.status}
            className={variant !== 'alternate' ? 'animate-fadeIn' : undefined}
            aria-current={item.status === 'current' ? 'step' : undefined}
            style={{ '--timeline-accent': item.color || color, '--timeline-delay': `${index * (variant === 'compact' ? 80 : 100)}ms` } as CSSProperties}
            onClick={item.onClick && (event => {
              const target = event.target
              if (!(target instanceof Element) || !event.currentTarget.contains(target) || event.defaultPrevented) return
              const control = target.closest(independentControl)
              if (!control || !event.currentTarget.contains(control)) item.onClick?.()
            })}>
            <div className="forge-timeline-track" aria-hidden="true">
              {showConnector && index < items.length - 1 && <span data-slot="timeline-connector"
                data-completed={item.status === 'completed' && items[index + 1].status === 'completed' || undefined} />}
              <span data-slot="timeline-indicator" className={item.status === 'completed' && variant !== 'alternate' ? 'animate-scaleIn' : undefined}>
                {item.icon ?? (item.status === 'completed' && <Checkmark12Regular />)}
              </span>
            </div>
            <div data-slot="timeline-content" data-interactive={item.onClick ? '' : undefined}>
              {item.status && item.status !== 'current' && <span className="forge-timeline-status">{item.status === 'completed' ? 'Completed' : 'Upcoming'}</span>}
              {variant === 'alternate' ? <Card variant="outlined" size="sm" padding="sm">{content}</Card> : content}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function EventTime({ dateTime, children }: { dateTime?: string; children: string }) {
  // Display strings such as “Week 2” are valid timeline labels, but not HTML datetime values.
  const iso = /^\d{4}-\d{2}-\d{2}(?:T\S+)?$/.test(children) && Number.isFinite(Date.parse(children))
  const value = dateTime || (iso ? children : undefined)
  return value ? <time dateTime={value}>{children}</time> : <>{children}</>
}

export interface ActivityItem {
  id: string
  user: { name: string; avatar?: string }
  action: string
  target?: string
  timestamp: string
  /** Machine-readable instant when timestamp is a display label. */
  dateTime?: string
  icon?: ReactNode
  color?: string
}

export interface ActivityTimelineProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children'> {
  items: ActivityItem[]
  maxItems?: number
}

export function ActivityTimeline({ items, maxItems, ...props }: ActivityTimelineProps) {
  const events = maxItems === undefined ? items : items.slice(0, Math.max(0, maxItems))
  return (
    <ol role="list" {...props} data-slot="activity-timeline">
      {events.map(item => (
        <li key={item.id}>
          <Avatar size="sm" name={item.user.name} src={item.user.avatar} color={item.color} showTooltip={false} aria-hidden="true" />
          <div className="forge-activity-content">
            <strong>{item.user.name}</strong> {item.action}{item.target && <> <strong>{item.target}</strong></>}
            <div className="forge-timeline-date"><EventTime dateTime={item.dateTime}>{item.timestamp}</EventTime></div>
          </div>
          {item.icon && <span className="forge-activity-icon" style={{ color: item.color }} aria-hidden="true">{item.icon}</span>}
        </li>
      ))}
    </ol>
  )
}
