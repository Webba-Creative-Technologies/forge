import {
  createContext, forwardRef, useCallback, useContext, useId, useRef, useState,
  type CSSProperties, type ForwardedRef, type HTMLAttributes, type MutableRefObject, type ReactNode, type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { Z_INDEX } from '../constants'
import { useAlertDialogEntrance, type AlertDialogEntrance } from '../hooks/useAlertDialogEntrance'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { ModalLayerContext, useModalLayer } from '../hooks/useModalLayer'
import { useDialogSurface, type DialogSurfaceProps } from '../hooks/useOverlayOpen'
import { Button, type ButtonProps } from './Button'
import { CardSurfaceContext } from './cardSurface'
import { DialogFooter } from './DialogFooter'
import { AlertDialogIntentContext } from './alertDialogIntent'
import { useDirection } from './Direction'
import '../styles/alert-dialog.css'

interface DialogContextValue {
  open: boolean
  confirmationPending?: boolean
  setOpen: (open: boolean) => void
  id: string
  surface: Omit<DialogSurfaceProps, 'open' | 'defaultOpen' | 'onOpenChange'>
  surfaceRef: ForwardedRef<HTMLDivElement>
}
const DialogContext = createContext<DialogContextValue | null>(null)
const ContentContext = createContext<{
  setTitle: (id: string | undefined) => void
  setDescription: (id: string | undefined) => void
  cancelRef: MutableRefObject<HTMLButtonElement | null>
} | null>(null)

function useDialog() {
  const dialog = useContext(DialogContext)
  if (!dialog) throw new Error('Render AlertDialog parts inside AlertDialog.')
  return dialog
}

function useContent() {
  const content = useContext(ContentContext)
  if (!content) throw new Error('Render this part inside AlertDialogContent.')
  return content
}

export const AlertDialogRoot = forwardRef<HTMLDivElement, DialogSurfaceProps & { children: ReactNode; confirmationPending?: boolean }>(
  function AlertDialogRoot({ children, confirmationPending, ...props }, ref) {
    const { open, setOpen, initialFocusRef, panel } = useDialogSurface(props)
    const id = useId()
    return (
      <DialogContext.Provider value={{ open, setOpen, confirmationPending, id: panel.id ?? id, surface: { ...panel, initialFocusRef }, surfaceRef: ref }}>
        {children}
      </DialogContext.Provider>
    )
  }
)

export const AlertDialogTrigger = forwardRef<HTMLButtonElement, ButtonProps>(function AlertDialogTrigger({
  variant = 'secondary', onClick, ...props
}, ref) {
  const dialog = useDialog()
  return (
    <Button {...props} ref={ref} data-slot="alert-dialog-trigger" type="button" variant={variant} aria-haspopup="dialog"
      aria-expanded={dialog.open} aria-controls={dialog.open ? dialog.id : undefined}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) dialog.setOpen(true) }} />
  )
})

export type AlertDialogSize = 'sm' | 'md' | 'lg' | 'default'

export interface AlertDialogPresentationProps {
  /** Preferred panel width. The default size is medium. */
  size?: AlertDialogSize
  /** Custom width, limited by the available viewport. */
  width?: CSSProperties['width']
  /** Entrance animation. Respects the Forge reduced-motion preference. @default 'slide' */
  entrance?: AlertDialogEntrance
}

export interface AlertDialogContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'>, AlertDialogPresentationProps {
  /** Show a warning beside the title and use the danger button variant for the confirming action. */
  destructive?: boolean
  /** Portal destination. Defaults to the document body. */
  container?: HTMLElement | null
  /** Custom initial focus target. The default target is the cancel button. */
  initialFocusRef?: RefObject<HTMLElement | null>
}

export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(function AlertDialogContent({
  children, size = 'default', width, entrance = 'slide', destructive = false, container, initialFocusRef, style, dir, ...dom
}, ref) {
  const dialog = useDialog()
  const direction = useDirection()
  const { initialFocusRef: rootFocus, ...panel } = dialog.surface
  const cancelRef = useRef<HTMLButtonElement | null>(null)
  const entranceRef = useAlertDialogEntrance(entrance)
  const { attach: attachRoot } = useForwardedElement(dialog.surfaceRef)
  const { attach: attachContent } = useForwardedElement(ref)
  const attach = useCallback((element: HTMLDivElement | null) => {
    attachRoot(element)
    attachContent(element)
    entranceRef(element)
  }, [attachRoot, attachContent, entranceRef])
  const layer = useModalLayer({ open: dialog.open, onClose: () => dialog.setOpen(false), closeOnEscape: !dialog.confirmationPending,
    initialFocus: initialFocusRef ?? rootFocus ?? cancelRef }, attach)
  const [title, setTitle] = useState<string>()
  const [description, setDescription] = useState<string>()
  if (!dialog.open || typeof document === 'undefined') return null
  const label = dom['aria-label'] ?? panel['aria-label']
  return createPortal(
    <div ref={layer.boundaryRef} dir={dir ?? direction}
      onClick={event => { if (dialog.confirmationPending === false && event.target === event.currentTarget) layer.dismiss() }}
      style={{ position: 'fixed', inset: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', padding: 'var(--spacing-md)',
        backgroundColor: 'rgba(0,0,0,.5)', zIndex: 'calc(' + Z_INDEX.modal + ' + var(--forge-modal-layer-offset, 0))' }}>
      <div {...panel} {...dom} id={dialog.id} role="alertdialog" aria-modal="true" tabIndex={-1}
        ref={layer.attachDialog} data-slot="alert-dialog-content" data-forge-alert-dialog="" data-size={size} data-destructive={destructive || undefined}
        aria-labelledby={dom['aria-labelledby'] ?? panel['aria-labelledby'] ?? (label ? undefined : title)}
        aria-describedby={dom['aria-describedby'] ?? panel['aria-describedby'] ?? description}
        style={{ maxHeight: 'calc(100dvh - 2 * var(--spacing-md))',
          display: 'flex', flexDirection: 'column', overflow: 'auto', overscrollBehavior: 'contain',
          backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)',
          ...{ '--field-surface': 'var(--bg-tertiary)' }, borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-modal)',
          ...panel.style, ...style, ...(width !== undefined && { width }) }}>
        <ContentContext.Provider value={{ setTitle, setDescription, cancelRef }}>
          <ModalLayerContext.Provider value={layer.id}>
            <AlertDialogIntentContext.Provider value={destructive}>
              <CardSurfaceContext.Provider value="secondary">{children}</CardSurfaceContext.Provider>
            </AlertDialogIntentContext.Provider>
          </ModalLayerContext.Provider>
        </ContentContext.Provider>
      </div>
    </div>, container ?? document.body
  )
})

export const AlertDialogHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertDialogHeader({
  style, ...dom
}, ref) {
  return <div {...dom} ref={ref} data-slot="alert-dialog-header" style={style} />
})

export const AlertDialogMedia = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertDialogMedia({
  style, ...dom
}, ref) {
  return <div {...dom} ref={ref} data-slot="alert-dialog-media" style={style} />
})

function useLabelRef<T extends HTMLElement>(ref: ForwardedRef<T>, id: string, setId: (id?: string) => void) {
  const { attach } = useForwardedElement(ref)
  return useCallback((node: T | null) => { attach(node); setId(node ? id : undefined) }, [attach, id, setId])
}

export const AlertDialogTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(function AlertDialogTitle({
  id, style, ...dom
}, ref) {
  const fallbackId = useId()
  const attach = useLabelRef(ref, id ?? fallbackId, useContent().setTitle)
  return <h2 {...dom} data-slot="alert-dialog-title" ref={attach} id={id ?? fallbackId} style={{ margin: 0, fontSize: '1.0625rem', lineHeight: 1.4,
    fontWeight: 600, overflowWrap: 'anywhere', ...style }} />
})

export const AlertDialogDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function AlertDialogDescription({
  id, style, ...dom
}, ref) {
  const fallbackId = useId()
  const attach = useLabelRef(ref, id ?? fallbackId, useContent().setDescription)
  return <p {...dom} data-slot="alert-dialog-description" ref={attach} id={id ?? fallbackId} style={{ margin: 0, fontSize: '0.875rem',
    color: 'var(--text-secondary)', lineHeight: 1.5, overflowWrap: 'anywhere', ...style }} />
})

export const AlertDialogFooter = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AlertDialogFooter({ style, ...props }, ref) {
  return <DialogFooter {...props} data-slot="alert-dialog-footer" ref={ref} inset padding="1rem"
    style={{ display: 'var(--forge-alert-footer-layout, flex)', ...style }} />
})

export const AlertDialogCancel = forwardRef<HTMLButtonElement, ButtonProps>(function AlertDialogCancel({
  variant = 'secondary', onClick, ...props
}, ref) {
  const dialog = useDialog()
  const { cancelRef } = useContent()
  const { attach } = useForwardedElement(ref)
  const attachCancel = useCallback((node: HTMLButtonElement | null) => {
    attach(node)
    cancelRef.current = node
  }, [attach, cancelRef])
  return <Button {...props} type="button" variant={variant} data-slot="alert-dialog-cancel" ref={attachCancel}
    onClick={event => { onClick?.(event); if (!event.defaultPrevented) dialog.setOpen(false) }} />
})

export const AlertDialogAction = forwardRef<HTMLButtonElement, ButtonProps>(function AlertDialogAction(actionProps, ref) {
  const dialog = useDialog()
  const destructive = useContext(AlertDialogIntentContext)
  const { variant = destructive ? 'danger' : 'primary', onClick, ...props } = actionProps
  return <Button {...props} type="button" variant={variant} data-slot="alert-dialog-action" ref={ref}
    onClick={event => { onClick?.(event); if (!event.defaultPrevented) dialog.setOpen(false) }} />
})
