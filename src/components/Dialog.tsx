import { createContext, forwardRef, useCallback, useContext, useId, useRef, useState, type ForwardedRef, type HTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Dismiss16Regular } from '@fluentui/react-icons'
import { useDialogSurface, type DialogSurfaceProps } from '../hooks/useOverlayOpen'
import { useModalLayer, ModalLayerContext } from '../hooks/useModalLayer'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Button, type ButtonProps } from './Button'
import { CardSurfaceContext } from './cardSurface'
import { useDirection } from './Direction'
import { DialogFooter as FooterLayout } from './DialogFooter'
import { DialogDismissScope, useDialogDismissSlot } from './dialogDismissContext'
import '../styles/dialog.css'

export interface DialogProps extends DialogSurfaceProps { children: ReactNode }
const Root = createContext<(ReturnType<typeof useDialogSurface> & { id: string }) | null>(null)
const Labels = createContext<{ title: (value?: string) => void; description: (value?: string) => void } | null>(null)
function useDialog() {
  const value = useContext(Root)
  if (!value) throw new Error('Render Dialog parts inside Dialog.')
  return value
}

export function Dialog({ children, ...props }: DialogProps) {
  const id = useId()
  const state = useDialogSurface(props)
  return <Root.Provider value={{ ...state, id: props.id ?? id }}>
    <Portal.Provider value={null}>{children}</Portal.Provider>
  </Root.Provider>
}

export const DialogTrigger = forwardRef<HTMLButtonElement, ButtonProps>(function DialogTrigger({ onClick, variant = 'secondary', ...props }, ref) {
  const dialog = useDialog()
  return <Button type="button" {...props} ref={ref} variant={variant} data-slot="dialog-trigger" aria-haspopup="dialog"
    aria-expanded={dialog.open} aria-controls={dialog.open ? dialog.id : undefined}
    onClick={event => {
      onClick?.(event)
      if (event.defaultPrevented) return
      // WebKit can leave pointer-activated buttons unfocused. Capture this opener for focus restoration.
      event.currentTarget.focus({ preventScroll: true })
      dialog.setOpen(true)
    }} />
})

export interface DialogContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  showCloseButton?: boolean
  closeLabel?: string
  dismissOnBackdrop?: boolean
  closeOnEscape?: boolean
  /** Maximum panel width. Use a preset, pixel width, or CSS length. */
  size?: 'sm' | 'md' | 'lg' | number | (string & {})
  fullScreen?: boolean
  container?: HTMLElement | null
  initialFocusRef?: DialogSurfaceProps['initialFocusRef']
}

export interface DialogPortalProps {
  children: ReactNode
  container?: HTMLElement | null
  initialFocusRef?: DialogSurfaceProps['initialFocusRef']
  dir?: 'rtl' | 'ltr' | 'auto' | string
  closeOnEscape?: boolean
}
const Portal = createContext<{
  layer: ReturnType<typeof useModalLayer<HTMLDivElement>>
  dismissOnBackdrop: { current: boolean }
  focus: { current: HTMLElement | null }
} | null>(null)

export function DialogPortal({ children, container, initialFocusRef, dir, closeOnEscape = true }: DialogPortalProps) {
  const dialog = useDialog()
  const direction = useDirection()
  const reducedMotion = useReducedMotion()
  const focus = useRef<HTMLElement | null>(null)
  const dismissOnBackdrop = useRef(true)
  const layer = useModalLayer({ open: dialog.open, onClose: dialog.close, closeOnEscape, initialFocus: initialFocusRef ?? dialog.initialFocusRef ?? focus })
  if (!dialog.open || typeof document === 'undefined') return null
  const boundary = <Portal.Provider value={{ layer, focus, dismissOnBackdrop }}>
    <div ref={layer.boundaryRef} data-slot="dialog-portal" data-forge-reduce-motion={reducedMotion} dir={dir ?? direction}>
      <ModalLayerContext.Provider value={layer.id}>{children}</ModalLayerContext.Provider>
    </div></Portal.Provider>
  return createPortal(boundary, container ?? document.body)
}

export const DialogOverlay = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function DialogOverlay({ onClick, ...props }, ref) {
  const portal = useContext(Portal)
  return <div aria-hidden="true" {...props} ref={ref} data-slot="dialog-overlay" data-forge-dialog-backdrop=""
    onClick={event => { onClick?.(event); if (!event.defaultPrevented && portal?.dismissOnBackdrop.current) portal.layer.dismiss() }} />
})

function Panel({ closeLabel = 'Close', showCloseButton = true, dismissOnBackdrop = true, initialFocusRef, children,
  contentRef, ...props }: Omit<DialogContentProps, 'container'> & { contentRef: ForwardedRef<HTMLDivElement> }) {
  const dialog = useDialog()
  const portal = useContext(Portal)!
  const [title, setTitle] = useState<string>()
  const [description, setDescription] = useState<string>()
  const { attach } = useForwardedElement(contentRef)
  const attachPanel = portal.layer.attachDialog
  const focus = portal.focus
  const backdrop = portal.dismissOnBackdrop
  const handle = useCallback((node: HTMLDivElement | null) => {
    attach(node)
    if (node) { focus.current = initialFocusRef?.current ?? null; backdrop.current = dismissOnBackdrop }
    attachPanel(node)
  }, [attach, attachPanel, focus, backdrop, initialFocusRef, dismissOnBackdrop])
  const panel = { ...dialog.panel, ...props, style: { ...dialog.panel.style, ...props.style } }
  return <div {...panel} role="dialog" aria-modal="true" tabIndex={-1} ref={handle}
    id={dialog.id} data-slot="dialog-content" aria-labelledby={panel['aria-labelledby'] ?? (panel['aria-label'] ? undefined : title)}
    aria-describedby={panel['aria-describedby'] ?? description}>
    <CardSurfaceContext.Provider value="secondary">
      <Labels.Provider value={{ title: setTitle, description: setDescription }}>
        <DialogDismissScope>{hasCustomClose => <>
          {children}
          {showCloseButton && !hasCustomClose && <Button type="button" variant="ghost" size="icon" data-slot="dialog-header-close"
            aria-label={closeLabel} onClick={portal.layer.dismiss}><Dismiss16Regular aria-hidden="true" /></Button>}
        </>}</DialogDismissScope>
      </Labels.Provider>
    </CardSurfaceContext.Provider>
  </div>
}

const dialogWidths = new Map<string, number>([['sm', 380], ['md', 480], ['lg', 600]])

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent({ container, closeOnEscape, size, fullScreen, style, ...props }, ref) {
  const portal = useContext(Portal)
  const width = typeof size === 'string' ? dialogWidths.get(size) ?? size : size
  const panel = <Panel {...props} contentRef={ref} data-fullscreen={fullScreen || undefined}
    style={size !== undefined && !fullScreen ? { width, ...style } : style} />
  return portal ? panel : <DialogPortal container={container} initialFocusRef={props.initialFocusRef} dir={props.dir} closeOnEscape={closeOnEscape}>
    <DialogOverlay />{panel}
  </DialogPortal>
})

export const DialogHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function DialogHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="dialog-header" />
})
export const DialogBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function DialogBody(props, ref) {
  return <div {...props} ref={ref} data-slot="dialog-body" />
})

export const DialogTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(function DialogTitle({ id, ...props }, ref) {
  const fallback = useId()
  const title = useContext(Labels)?.title
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((node: HTMLHeadingElement | null) => { attach(node); title?.(node ? id ?? fallback : undefined) }, [attach, title, id, fallback])
  return <h2 {...props} ref={handle} id={id ?? fallback} data-slot="dialog-title" />
})

export const DialogDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function DialogDescription({ id, ...props }, ref) {
  const fallback = useId()
  const description = useContext(Labels)?.description
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((node: HTMLParagraphElement | null) => { attach(node); description?.(node ? id ?? fallback : undefined) }, [attach, description, id, fallback])
  return <p {...props} ref={handle} id={id ?? fallback} data-slot="dialog-description" />
})

export const DialogClose = forwardRef<HTMLButtonElement, ButtonProps>(function DialogClose({ onClick, variant = 'secondary', children = 'Close', ...props }, ref) {
  const dialog = useDialog()
  const visible = useDialogDismissSlot()
  return visible ? <Button {...props} ref={ref} type="button" data-slot="dialog-close" variant={variant}
    onClick={event => { onClick?.(event); if (!event.defaultPrevented) dialog.close() }}>{children}</Button> : null
})

export interface DialogFooterProps extends HTMLAttributes<HTMLElement> { showCloseButton?: boolean; closeLabel?: string }
export const DialogFooter = forwardRef<HTMLElement, DialogFooterProps>(function DialogFooter({ showCloseButton = false, closeLabel, children, ...props }, ref) {
  return <FooterLayout {...props} ref={ref} data-slot="dialog-footer" inset padding="var(--forge-dialog-footer-padding, 0)">
    {showCloseButton && <DialogClose>{closeLabel}</DialogClose>}{children}
  </FooterLayout>
})
