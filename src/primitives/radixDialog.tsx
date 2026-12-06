import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Dialog as P } from 'radix-ui'
import { Dismiss16Regular } from '@fluentui/react-icons'
import { Button, type ButtonProps } from '../components/Button'
import { DialogDismissScope, useDialogDismissSlot } from '../components/dialogDismissContext'
import { styledPart } from './styledPart'
import '../styles/primitive-dialog.css'
export { DialogHeader, DialogBody } from '../components/Dialog'

export const Dialog = P.Root
export const DialogTrigger = P.Trigger
export const DialogPortal = P.Portal
export const DialogOverlay: typeof P.Overlay = styledPart(P.Overlay, 'dialog-overlay', {}, { 'data-slot': 'dialog-overlay' })
export const DialogTitle: typeof P.Title = styledPart(P.Title, 'dialog-title', {}, { 'data-slot': 'dialog-title' })
export const DialogDescription: typeof P.Description = styledPart(P.Description, 'dialog-description', {}, { 'data-slot': 'dialog-description' })
type CloseProps = ComponentPropsWithoutRef<typeof P.Close> & Pick<ButtonProps, 'variant' | 'size' | 'tone'>
const NativeClose = forwardRef<HTMLButtonElement, CloseProps>(function NativeClose({ variant = 'secondary', size, tone, asChild, children, ...props }, ref) {
  return <P.Close {...props} ref={ref} asChild>{asChild ? children : <Button variant={variant} size={size} tone={tone}>{children}</Button>}</P.Close>
})
export const DialogClose = forwardRef<HTMLButtonElement, CloseProps>(function DialogClose(props, ref) {
  const visible = useDialogDismissSlot()
  return visible ? <NativeClose {...props} ref={ref} data-slot="dialog-close" /> : null
})
export interface DialogContentProps extends ComponentPropsWithoutRef<typeof P.Content> {
  showCloseButton?: boolean
  closeLabel?: string
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
  overlayProps?: ComponentPropsWithoutRef<typeof P.Overlay>
}
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent({
  showCloseButton = true, closeLabel = 'Close', portalProps, overlayProps, children, ...props
}, ref) {
  return <P.Portal {...portalProps}><DialogOverlay {...overlayProps} /><P.Content {...props} ref={ref} data-slot="dialog-content" data-forge-floating-dialog="">
    <DialogDismissScope>{custom => <>{children}{showCloseButton && !custom && <NativeClose variant="ghost" size="icon-sm" aria-label={closeLabel} data-slot="dialog-header-close"><Dismiss16Regular aria-hidden="true" /></NativeClose>}</>}</DialogDismissScope>
  </P.Content></P.Portal>
})
export const DialogFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'> & { showCloseButton?: boolean; closeLabel?: string }>(function DialogFooter({
  showCloseButton, closeLabel = 'Close', children, ...props
}, ref) {
  return <div {...props} ref={ref} data-slot="dialog-footer">{children}{showCloseButton && <DialogClose>{closeLabel}</DialogClose>}</div>
})
