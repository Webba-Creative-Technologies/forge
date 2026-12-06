import '../styles/notification.css'
import { useState, useRef, useEffect, createContext, useContext, useCallback, ReactNode } from 'react'
import {
  Dismiss16Regular,
  CheckmarkCircle20Filled,
  ErrorCircle20Filled,
  Warning20Filled,
  Info20Filled
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Text } from './Typography'
import { Z_INDEX } from '../constants'
import { useInteractionState } from '../hooks/useInteractionState'

// TYPES
export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export type NotificationEntrance = 'none' | 'slide' | 'expressive'
const positions = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const
export type NotificationPosition = typeof positions[number]

export interface NotificationData {
  id: string
  variant: NotificationType
  title: string
  message?: string
  position?: NotificationPosition
  entrance?: NotificationEntrance
  duration?: number | null // null = persistent
  actions?: Array<{
    label: string
    onClick: () => void
    variant?: 'primary' | 'secondary' | 'ghost'
  }>
  avatar?: string
  icon?: ReactNode
  onClose?: () => void
  timestamp?: Date
}

interface NotificationContextType {
  notifications: NotificationData[]
  notify: (notification: Omit<NotificationData, 'id'>) => string
  dismiss: (id: string) => void
  dismissAll: () => void
}

// CONTEXT
const NotificationContext = createContext<NotificationContextType | null>(null)

export function useNotification() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider')
  }
  return context
}

// PROVIDER
interface NotificationProviderProps {
  children: ReactNode
  position?: NotificationPosition
  entrance?: NotificationEntrance
  maxVisible?: number
}

export function NotificationProvider({
  children,
  position = 'top-right',
  entrance = 'slide',
  maxVisible = 5
}: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<NotificationData[]>([])

  const notify = useCallback((notification: Omit<NotificationData, 'id'>): string => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newNotification: NotificationData = {
      ...notification,
      position: notification.position ?? position,
      entrance: notification.entrance ?? entrance,
      id,
      timestamp: notification.timestamp ?? new Date()
    }

    setNotifications(prev => [newNotification, ...prev])
    return id
  }, [position, entrance])

  const dismiss = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const dismissAll = useCallback(() => {
    setNotifications([])
  }, [])

  const visible = maxVisible > 0 ? notifications.slice(-maxVisible) : []
  return (
    <NotificationContext.Provider value={{ notifications, notify, dismiss, dismissAll }}>
      {children}
      {positions.map(placement => {
        const cards = visible.filter(card => card.position === placement)
        if (!cards.length) return null
        return <div key={placement} className="forge-notification-stack" data-position={placement}
          style={{ zIndex: Z_INDEX.notification }}>
          {cards.map(card => <NotificationItem key={card.id} notification={card} onClose={dismiss} />)}
        </div>
      })}
    </NotificationContext.Provider>
  )
}

// NOTIFICATION ITEM
const typeConfig: Record<NotificationType, { icon: ReactNode; color: string }> = {
  info: { icon: <Info20Filled />, color: 'var(--color-info)' },
  success: { icon: <CheckmarkCircle20Filled />, color: 'var(--color-success)' },
  warning: { icon: <Warning20Filled />, color: 'var(--color-warning)' },
  error: { icon: <ErrorCircle20Filled />, color: 'var(--color-error)' }
}

interface NotificationItemProps {
  notification: NotificationData
  onClose: (id: string) => void
}

function NotificationItem({ notification, onClose }: NotificationItemProps) {
  const [isLeaving, setIsLeaving] = useState(false)
  const { hovered, focused, bind } = useInteractionState()
  const remaining = useRef(notification.duration === undefined ? 5000 : notification.duration)
  useEffect(() => {
    if (isLeaving || hovered || focused || remaining.current === null) return
    const start = Date.now()
    const timer = window.setTimeout(() => setIsLeaving(true), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current = Math.max(0, (remaining.current ?? 0) - (Date.now() - start))
    }
  }, [hovered, focused, isLeaving])

  useEffect(() => {
    if (!isLeaving) return
    const timer = window.setTimeout(() => {
      onClose(notification.id)
      notification.onClose?.()
    }, 200)
    return () => clearTimeout(timer)
  }, [isLeaving, notification, onClose])

  const handleDismiss = () => setIsLeaving(true)
  const config = typeConfig[notification.variant]

  return (
    <div className="forge-notification" data-entrance={notification.entrance} data-position={notification.position}
      {...bind}
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        overflowWrap: 'anywhere',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-toast)',
        padding: '1rem',
        pointerEvents: 'auto',
        opacity: isLeaving ? 0 : 1,
        transition: 'opacity .2s ease-out',
      }}
    >
      <div style={{ display: 'flex', gap: 10 }}>
        {/* Icon or Avatar */}
        <div data-notification-icon style={{ flexShrink: 0, paddingTop: 2, alignSelf: 'flex-start' }}>
          {notification.avatar ? (
            <img
              src={notification.avatar}
              alt=""
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-full)',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{
              color: config.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {notification.icon || config.icon}
            </div>
          )}
        </div>

        {/* Content */}
        <div data-notification-body style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
            <Text role={notification.variant === 'error' ? 'alert' : 'status'} weight="semibold" style={{ marginBottom: 2 }}>
              {notification.title}
            </Text>
            <Button type="button" aria-label="Dismiss notification"
              icon={<Dismiss16Regular />}
              size="icon-xs"
              variant="ghost"
              onClick={handleDismiss}
            />
          </div>

          {notification.message && (
            <Text size="sm" color="secondary" style={{ marginBottom: notification.actions ? 12 : 0 }}>
              {notification.message}
            </Text>
          )}

          {/* Actions */}
          {notification.actions && notification.actions.length > 0 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {notification.actions.map((action, i) => (
                <Button
                  key={i}
                  variant={action.variant || (i === 0 ? 'primary' : 'secondary')}
                  size="xs"
                  onClick={() => {
                    action.onClick()
                    handleDismiss()
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}

          {/* Timestamp */}
          {notification.timestamp && (
            <Text size="xs" color="muted" style={{ marginTop: 8 }}>
              {formatTime(notification.timestamp)}
            </Text>
          )}
        </div>
      </div>
    </div>
  )
}

// HELPERS
function formatTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (seconds < 60) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  if (hours < 24) return `${hours}h ago`
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

// STANDALONE NOTIFICATION (no provider needed)
interface StandaloneNotificationProps {
  entrance?: NotificationEntrance
  variant: NotificationType
  title: string
  message?: string
  onClose?: () => void
  actions?: NotificationData['actions']
  className?: string
  style?: React.CSSProperties
}

export function Notification({
  entrance = 'none',
  variant,
  title,
  message,
  onClose,
  actions,
  className,
  style
}: StandaloneNotificationProps) {
  const { hovered, bind } = useInteractionState()

  const config = typeConfig[variant]

  return (
    <div
      className={['forge-notification', className].filter(Boolean).join(' ')} data-entrance={entrance}
      {...bind}
      style={{
        backgroundColor: hovered ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem',
        display: 'flex',
        gap: 10,
        transition: 'all 0.15s ease',
        ...style
      }}
    >
      <div data-notification-icon style={{
        color: config.color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        paddingTop: 2
      }}>
        {config.icon}
      </div>

      <div data-notification-body style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text weight="semibold">{title}</Text>
          {onClose && (
            <Button type="button" aria-label="Dismiss notification" icon={<Dismiss16Regular />} size="icon-xs" variant="ghost" onClick={onClose} />
          )}
        </div>
        {message && <Text size="sm" color="secondary">{message}</Text>}
        {actions && actions.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {actions.map((action, i) => (
              <Button
                key={i}
                variant={action.variant || (i === 0 ? 'primary' : 'secondary')}
                size="xs"
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
