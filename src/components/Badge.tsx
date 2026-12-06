import { forwardRef, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode, type RefCallback, type Ref } from 'react'
import { Dismiss12Regular } from '@fluentui/react-icons'
import { useForwardedElement } from '../hooks/useForwardedElement'
import type { BadgeVariant } from '../types'
import '../styles/badge.css'

export type BadgeSize = 'sm' | 'md' | 'lg'
export interface BadgeProps extends AnchorHTMLAttributes<HTMLElement> {
  children?: ReactNode
  variant?: BadgeVariant | null
  size?: BadgeSize
  dot?: boolean
  onClose?: () => void
  /** Accessible name for the separate remove button. Defaults to Remove followed by the text label. */
  closeLabel?: string
  /** Compose the badge with a router link or a custom element. Forward the supplied attributes and children. */
  render?: (props: HTMLAttributes<HTMLElement> & { ref: RefCallback<HTMLElement> }) => ReactNode
}

export const Badge = forwardRef<HTMLElement, BadgeProps>(function Badge({
  children, variant = 'default', size = 'md', dot, onClose, closeLabel, render, href,
  onClick, target, rel, download, className, style, ...props
}, ref) {
  const { attach: setElement } = useForwardedElement(ref)
  const appearance = { 'data-forge-part': 'badge', 'data-variant': variant, 'data-size': size, className, style }
  const content = dot ? <><span data-badge-dot="" aria-hidden="true" />{children}</> : children
  const surface = {
    ...props, ...(onClose ? { 'data-badge-label': '' } : appearance), onClick, children: content,
  }
  let label: ReactNode
  if (render) label = render({ ...surface, ref: setElement })
  else if (href !== undefined) {
    label = <a {...surface} href={href} target={target} rel={rel} download={download} ref={ref as Ref<HTMLAnchorElement>} />
  } else if (onClick) {
    label = <button {...surface} type="button" ref={ref as Ref<HTMLButtonElement>} />
  } else {
    label = <span {...surface} ref={ref as Ref<HTMLSpanElement>} />
  }
  if (!onClose) return <>{label}</>
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : props['aria-label']
  return <span {...appearance} data-dismissible="">
    {label}
    <button type="button" data-badge-dismiss="" aria-label={closeLabel ?? (text ? 'Remove ' + text : 'Remove badge')}
      onClick={event => { event.stopPropagation(); onClose() }}><Dismiss12Regular aria-hidden="true" /></button>
  </span>
})

// Status Badge (with semantic colors)
type StatusType = 'active' | 'inactive' | 'pending' | 'completed' | 'error' | 'draft'

interface StatusBadgeProps {
  status: StatusType
  label?: string
}

const statusConfig: Record<StatusType, { variant: BadgeVariant; label: string }> = {
  active: { variant: 'success', label: 'Active' },
  inactive: { variant: 'secondary', label: 'Inactive' },
  pending: { variant: 'warning', label: 'Pending' },
  completed: { variant: 'success', label: 'Completed' },
  error: { variant: 'error', label: 'Error' },
  draft: { variant: 'secondary', label: 'Draft' }
}

export function StatusBadge({ status, label, onClick }: StatusBadgeProps & { onClick?: () => void }) {
  const config = statusConfig[status]
  return (
    <Badge variant={config.variant} dot onClick={onClick}>
      {label || config.label}
    </Badge>
  )
}

// Priority Badge
type PriorityType = 'low' | 'medium' | 'high' | 'urgent'

interface PriorityBadgeProps {
  priority: PriorityType
}

const priorityConfig: Record<PriorityType, { variant: BadgeVariant; label: string }> = {
  low: { variant: 'secondary', label: 'Low' },
  medium: { variant: 'info', label: 'Medium' },
  high: { variant: 'warning', label: 'High' },
  urgent: { variant: 'error', label: 'Urgent' }
}

export function PriorityBadge({ priority, onClick }: PriorityBadgeProps & { onClick?: () => void }) {
  const config = priorityConfig[priority]
  return <Badge variant={config.variant} onClick={onClick}>{config.label}</Badge>
}

// Count Badge (for notifications)
interface CountBadgeProps {
  count: number
  max?: number
}

export function CountBadge({ count, max = 99 }: CountBadgeProps) {
  if (count <= 0) return null

  return (
    <span style={{
      minWidth: 18,
      height: 18,
      padding: '0 0.375rem',
      borderRadius: 'var(--radius-lg)',
      backgroundColor: 'var(--brand-fill)',
      color: 'var(--brand-on-primary)',
      fontSize: '0.6875rem',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {count > max ? `${max}+` : count}
    </span>
  )
}
