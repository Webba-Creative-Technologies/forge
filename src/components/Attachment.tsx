import { Document20Regular, Dismiss16Regular, DismissCircle20Filled } from '@fluentui/react-icons'
import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { Button, type ButtonProps, type ButtonSize } from './Button'
import { Progress } from './Progress'
import { CardSurfaceContext } from './cardSurface'
import { Link } from './Typography'
import '../styles/attachment.css'

export type AttachmentStatus = 'ready' | 'uploading' | 'processing' | 'error'
export type AttachmentState = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

const AttachmentStateContext = createContext<AttachmentState>('done')

export interface AttachmentProps extends HTMLAttributes<HTMLDivElement> {
  /** File name for the compact API. Omit it when composing the named parts. */
  name?: string
  description?: string
  href?: string
  icon?: ReactNode
  status?: AttachmentStatus
  /** Upload percentage in the inclusive range 0–100. */
  progress?: number
  error?: string
  onRemove?: () => void
  onRetry?: () => void
  /** Current upload lifecycle. Takes precedence over status. */
  state?: AttachmentState
  size?: 'default' | 'sm' | 'xs' | null
  orientation?: 'horizontal' | 'vertical' | null
}

export const Attachment = forwardRef<HTMLDivElement, AttachmentProps>(function Attachment({
  name, description, href, icon = <Document20Regular />, status = 'ready', progress, error, onRemove, onRetry,
  state = status === 'ready' ? 'done' : status, size = 'default', orientation = 'horizontal', children, ...props
}, ref) {
  const parent = useContext(CardSurfaceContext)
  const value = typeof progress === 'number' && Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : undefined
  return <AttachmentStateContext.Provider value={state}>
    <div {...props} ref={ref} data-forge-part="attachment" data-state={state} data-size={size}
      data-orientation={orientation} data-surface={parent === 'secondary' ? 'tertiary' : 'secondary'}>
      {name !== undefined && <>
        <AttachmentMedia aria-hidden="true">{icon}</AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>{href && state === 'done' ? <Link href={href}>{name}</Link> : name}</AttachmentTitle>
          {description && <AttachmentDescription>{description}</AttachmentDescription>}
          {(state === 'uploading' || state === 'processing') &&
            <AttachmentDescription role="status">{state === 'uploading' ? 'Uploading' : 'Processing'}</AttachmentDescription>}
          {state === 'uploading' && value !== undefined && <Progress value={value} aria-label={`Upload progress for ${name}`} />}
          {state === 'error' && <AttachmentDescription role="alert">{error ?? 'Unable to upload this file.'}</AttachmentDescription>}
        </AttachmentContent>
        {((state === 'error' && onRetry) || onRemove) && <AttachmentActions>
          {state === 'error' && onRetry && <AttachmentAction size="sm" onClick={onRetry}>Retry</AttachmentAction>}
          {onRemove && <AttachmentAction aria-label={`Remove ${name}`} onClick={onRemove}><Dismiss16Regular /></AttachmentAction>}
        </AttachmentActions>}
      </>}
      {children}
    </div>
  </AttachmentStateContext.Provider>
})

export interface AttachmentMediaProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'icon' | 'image' | null
}
export const AttachmentMedia = forwardRef<HTMLDivElement, AttachmentMediaProps>(function AttachmentMedia({ variant = 'icon', children, dangerouslySetInnerHTML, ...props }, ref) {
  const state = useContext(AttachmentStateContext)
  const showErrorIcon = state === 'error' && variant === 'icon'
  return <div {...props} ref={ref} data-forge-part="attachment-media" data-variant={variant}
    dangerouslySetInnerHTML={showErrorIcon ? undefined : dangerouslySetInnerHTML}>
    {showErrorIcon ? <DismissCircle20Filled data-forge-part="attachment-error-icon" aria-hidden="true" /> : children}
  </div>
})

export const AttachmentContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AttachmentContent(props, ref) {
  return <div {...props} ref={ref} data-forge-part="attachment-content" />
})
export const AttachmentTitle = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AttachmentTitle(props, ref) {
  return <span {...props} ref={ref} data-forge-part="attachment-title" />
})
export const AttachmentDescription = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AttachmentDescription(props, ref) {
  return <span {...props} ref={ref} data-forge-part="attachment-description" />
})
export const AttachmentActions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AttachmentActions(props, ref) {
  return <div {...props} ref={ref} data-forge-part="attachment-actions" />
})

export interface AttachmentActionProps extends Omit<ButtonProps, 'size' | 'variant'> {
  variant?: ButtonProps['variant'] | null
  size?: ButtonSize | null
}
export const AttachmentAction = forwardRef<HTMLButtonElement, AttachmentActionProps>(function AttachmentAction({
  size = 'icon-xs', variant = 'secondary', type = 'button', style, ...props
}, ref) {
  return <Button {...props} type={type} ref={ref} variant={variant ?? 'secondary'} size={size ?? 'md'} data-forge-part="attachment-action" style={style} />
})

export interface AttachmentTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render a link or another interactive element with the trigger attributes. */
  render?: (props: HTMLAttributes<HTMLElement>) => ReactNode
}

export const AttachmentTrigger = forwardRef<HTMLElement, AttachmentTriggerProps>(function AttachmentTrigger({ render, type, ...props }, ref) {
  const triggerProps = { ...props, 'data-forge-part': 'attachment-trigger', ref }
  return render ? <>{render(triggerProps)}</> : <button {...triggerProps} type={type ?? 'button'} ref={ref as React.Ref<HTMLButtonElement>} />
})

export const AttachmentGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AttachmentGroup({ children, ...props }, ref) {
  const viewport = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => viewport.current!, [])
  useEffect(() => {
    const row = viewport.current!
    function updateEdges() {
      const bounds = row.getBoundingClientRect()
      const first = row.firstElementChild?.getBoundingClientRect()
      const last = row.lastElementChild?.getBoundingClientRect()
      row.toggleAttribute('data-fade-left', !!first && !!last && Math.min(first.left, last.left) < bounds.left - 1)
      row.toggleAttribute('data-fade-right', !!first && !!last && Math.max(first.right, last.right) > bounds.right + 1)
    }
    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(row)
    for (const child of Array.from(row.children)) observer.observe(child)
    row.addEventListener('scroll', updateEdges, { passive: true })
    return () => { observer.disconnect(); row.removeEventListener('scroll', updateEdges) }
  }, [children])
  return <div {...props} ref={viewport} data-forge-part="attachment-group">{children}</div>
})
