import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { Button } from './Button'

export interface DialogDismissProps {
  /** Select the location of the built-in dismiss control. */
  dismissAction?: 'header' | 'footer' | 'none'
  /** Label for the footer dismiss button. Defaults to Close. */
  dismissLabel?: string
}

interface DialogFooterProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode
  align?: 'left' | 'right' | 'space-between'
  inset?: boolean
  padding?: string
  dismiss?: { label?: string; onDismiss: () => void }
}

export const DialogFooter = forwardRef<HTMLElement, DialogFooterProps>(function DialogFooter({
  children, align = 'right', inset = false, padding, dismiss, style, ...dom
}, ref) {
  const justifyContent = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'space-between'
  return (
    <footer {...dom} ref={ref} style={{
      display: 'flex',
      flexWrap: 'wrap',
      flexShrink: 0,
      justifyContent,
      gap: 'var(--spacing-sm)',
      padding: padding ?? (inset ? 'var(--spacing-sm) var(--spacing-lg) var(--spacing-md)' : undefined),
      marginTop: inset ? 'auto' : 'var(--spacing-md)',
      ...style
    }}>
      {dismiss && <Button type="button" variant="secondary" onClick={dismiss.onDismiss}>{dismiss.label ?? 'Close'}</Button>}
      {children}
    </footer>
  )
})
