import { forwardRef, useState, type HTMLAttributes } from 'react'
import { CheckmarkCircle20Filled, Dismiss16Regular, DismissCircle20Filled, Info20Filled, Warning20Filled } from '@fluentui/react-icons'
import { Button } from './Button'

const statusIcons = {
  default: undefined,
  destructive: undefined,
  success: CheckmarkCircle20Filled,
  info: Info20Filled,
  warning: Warning20Filled,
  error: DismissCircle20Filled,
}

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /** Semantic treatment. Success and info use polite announcements by default. */
  variant?: 'default' | 'success' | 'info' | 'warning' | 'error' | 'destructive' | null
  /** Neutral colors the text and icon on a grey surface. @default 'tinted' */
  appearance?: 'tinted' | 'neutral'
  /** Show a close button that dismisses this alert. @default false */
  dismissible?: boolean
  /** Accessible name for the close button. @default 'Dismiss alert' */
  dismissLabel?: string
  /** Called when the close button dismisses the alert. */
  onDismiss?: () => void
  /** Placement of AlertAction relative to the message. Side placements mirror in RTL. @default 'top-right' */
  actionPosition?: 'top-right' | 'center-right' | 'bottom-right' | 'below-text'
  /** Motion on mount. Expressive introduces the icon before expanding the surface. @default 'none' */
  entrance?: 'none' | 'slide' | 'expressive'
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant = 'default', appearance = 'tinted', entrance = 'none', dismissible = false, dismissLabel = 'Dismiss alert',
    onDismiss, actionPosition = 'top-right', role, className, children, dangerouslySetInnerHTML, ...props }, ref
) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  const entranceIcon = variant === 'destructive' ? DismissCircle20Filled : Info20Filled
  const needsIcon = entrance === 'expressive' || (variant === 'destructive' && appearance !== 'tinted')
  const Icon = statusIcons[variant ?? 'default'] ?? (needsIcon ? entranceIcon : undefined)
  const announcement = variant === 'success' || variant === 'info' ? 'status' : 'alert'
  let content = children
  if (dangerouslySetInnerHTML && dismissible) {
    content = <div data-slot="alert-html" dangerouslySetInnerHTML={dangerouslySetInnerHTML} />
  } else if (Icon && !dangerouslySetInnerHTML) {
    content = <>{children}<Icon data-alert-fallback-icon="" aria-hidden="true" /></>
  }
  return <div {...props} ref={ref} role={role ?? announcement} className={className ? `forge-alert ${className}` : 'forge-alert'}
    data-slot="alert" data-variant={variant ?? undefined} data-appearance={appearance} data-action-position={actionPosition}
    dangerouslySetInnerHTML={dismissible ? undefined : dangerouslySetInnerHTML} data-entrance={entrance === 'none' ? undefined : entrance}>
    {dismissible ? <>{content}
      <Button variant="ghost" type="button" size="icon-xs" data-slot="alert-dismiss" aria-label={dismissLabel} icon={<Dismiss16Regular aria-hidden="true" />}
        onClick={() => { setDismissed(true); onDismiss?.() }} />
    </> : content}
  </div>
})

export const AlertTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertTitle(props, ref) {
  return <div {...props} ref={ref} data-slot="alert-title" />
})

export const AlertDescription = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertDescription(props, ref) {
  return <div {...props} ref={ref} data-slot="alert-description" />
})

export const AlertAction = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertAction(props, ref) {
  return <div {...props} ref={ref} data-slot="alert-action" />
})
