import { ReactNode, forwardRef, useId } from 'react'
import {
  Warning20Regular,
  Delete20Regular,
  Info20Regular,
  CheckmarkCircle20Regular
} from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useModalLayer } from '../hooks/useModalLayer'
import { useDialogSurface, type DialogSurfaceProps } from '../hooks/useOverlayOpen'
import { Button } from './Button'
import { DialogFooter } from './DialogFooter'
import { useAlertDialogEntrance } from '../hooks/useAlertDialogEntrance'
import { AlertDialogRoot, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogCancel, AlertDialogAction, type AlertDialogPresentationProps } from './AlertDialogParts'

export interface AlertDialogProps extends DialogSurfaceProps, AlertDialogPresentationProps {
  /** Supply a title for acknowledgement or confirmation, or use composable children. */
  title?: string
  children?: ReactNode
  description?: string
  buttonText?: string
  buttonVariant?: 'primary' | 'secondary'
  variant?: 'info' | 'success' | 'warning' | 'error' | 'default' | 'danger'
  /** Adds a confirmation action. The caller controls when the dialog closes. */
  onConfirm?: () => void
  confirmText?: string
  cancelText?: string
  confirmButtonVariant?: 'primary' | 'secondary' | 'danger'
  /** Disable confirmation and dismissal while a confirmation operation is pending. */
  loading?: boolean
  icon?: ReactNode
}

export const AlertDialog = forwardRef<HTMLDivElement, AlertDialogProps>(function AlertDialog(props, ref) {
  if (props.title !== undefined && props.onConfirm) return <Confirmation {...props} title={props.title} onConfirm={props.onConfirm} ref={ref} />
  if (props.title !== undefined) return <AcknowledgementDialog {...props} ref={ref} />
  const { children, open, defaultOpen, onOpenChange, initialFocusRef, id, className, style,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy } = props
  return <AlertDialogRoot ref={ref} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}
    initialFocusRef={initialFocusRef} id={id} className={className} style={style}
    aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}>{children}</AlertDialogRoot>
})

const Confirmation = forwardRef<HTMLDivElement, AlertDialogProps & { title: string; onConfirm: () => void }>(function Confirmation({
  title, onConfirm, description, confirmText = 'Confirm', cancelText = 'Cancel', confirmButtonVariant,
  loading = false, variant = 'default', icon, children, size, width, entrance, buttonText: _buttonText, buttonVariant: _buttonVariant, ...surface
}, ref) {
  const destructive = variant === 'danger' || variant === 'error'
  const titleIcon = icon ?? (variant === 'success' ? <CheckmarkCircle20Regular /> : variant === 'warning' ? <Warning20Regular />
    : variant === 'info' ? <Info20Regular /> : undefined)
  return <AlertDialogRoot {...surface} ref={ref} confirmationPending={loading}>
    <AlertDialogContent size={size} width={width} entrance={entrance} destructive={destructive}>
      <AlertDialogHeader>
        <AlertDialogTitle data-custom-icon={titleIcon ? '' : undefined}>
          {titleIcon && <span data-dialog-entrance-icon="" aria-hidden="true">{titleIcon}</span>}{title}
        </AlertDialogTitle>
        {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        {children}
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={loading}>{cancelText}</AlertDialogCancel>
        <AlertDialogAction variant={confirmButtonVariant} loading={loading} onClick={event => {
          event.preventDefault()
          onConfirm()
        }}>{confirmText}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialogRoot>
})

const AcknowledgementDialog = forwardRef<HTMLDivElement, AlertDialogProps>(function AcknowledgementDialog({
  title,
  description,
  buttonText = 'OK',
  buttonVariant = 'secondary',
  onConfirm: _onConfirm, confirmText: _confirmText, cancelText: _cancelText, confirmButtonVariant: _confirmVariant, loading: _loading,
  variant = 'info',
  icon,
  size = 'default',
  width,
  entrance = 'slide',
  children: _children,
  ...surface
}, ref) {
  const { open, close, initialFocusRef, panel } = useDialogSurface(surface)
  const layer = useModalLayer({ open, onClose: close, initialFocus: initialFocusRef }, ref)
  const attach = useAlertDialogEntrance(entrance, layer.attachDialog)
  const titleId = useId()
  const descriptionId = useId()

  if (!open) return null

  const variantConfig = {
    default: { icon: icon ?? <Info20Regular />, iconColor: 'var(--text-primary)' },
    danger: { icon: icon ?? <Delete20Regular />, iconColor: 'var(--error-text)' },
    info: {
      icon: icon || <Info20Regular />,
      iconColor: 'var(--info)'
    },
    success: {
      icon: icon || <CheckmarkCircle20Regular />,
      iconColor: 'var(--success)'
    },
    warning: {
      icon: icon || <Warning20Regular />,
      iconColor: 'var(--warning)'
    },
    error: {
      icon: icon || <Delete20Regular />,
      iconColor: 'var(--error)'
    }
  }

  const config = variantConfig[variant]
  return (
    <div ref={layer.boundaryRef} style={{ display: 'contents' }}>
      <div
        onClick={layer.dismiss}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: `calc(${Z_INDEX.modalBackdrop} + var(--forge-modal-layer-offset, 0))`,
          opacity: 1
        }}
      />
      <div
        {...panel}
        ref={attach}
        data-forge-alert-dialog="" data-size={size} data-entrance={entrance}
        role="alertdialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={panel['aria-labelledby'] ?? (panel['aria-label'] ? undefined : titleId)}
        aria-describedby={panel['aria-describedby'] ?? (description ? descriptionId : undefined)}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxHeight: 'calc(100dvh - 2 * var(--spacing-md))',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-secondary)',
          ...{ '--field-surface': 'var(--bg-tertiary)' },
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-modal)',
          zIndex: `calc(${Z_INDEX.modal} + var(--forge-modal-layer-offset, 0))`,
          ...panel.style,
          ...(width !== undefined && { width })
        }}
      >
        <div style={{ overflowY: 'auto', minHeight: 0, padding: 'var(--spacing-lg) var(--spacing-lg) var(--spacing-sm)' }}>
          {/* Header with icon + title */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            marginBottom: description ? 'var(--spacing-sm)' : 0
          }}>
            <span data-dialog-entrance-icon="" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: config.iconColor,
              fontSize: 20,
              flexShrink: 0,
              height: '1.5rem',
              marginTop: '0.0625rem'
            }}>
              {config.icon}
            </span>
            <h2 id={titleId} style={{
              margin: 0,
              fontSize: '1.0625rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: '1.5rem'
            }}>
              {title}
            </h2>
          </div>

          {description && (
            <p id={descriptionId} style={{
              margin: 0,
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5
            }}>
              {description}
            </p>
          )}

        </div>
        <DialogFooter inset>
          <Button ref={layer.initialFocusRef} type="button" variant={buttonVariant} onClick={layer.dismiss}>
            {buttonText}
          </Button>
        </DialogFooter>
      </div>
    </div>
  )
})
