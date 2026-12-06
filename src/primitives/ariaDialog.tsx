import { createContext, forwardRef, useCallback, useContext, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Dialog as P, DialogTrigger, Heading, Modal, ModalOverlay, Text } from 'react-aria-components'
import { Dismiss16Regular } from '@fluentui/react-icons'
import { Button } from './ariaButton'
import { DialogDismissScope, useDialogDismissSlot } from '../components/dialogDismissContext'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { styledPart } from './styledPart'
import { modalClassName } from './ariaModalClassName'
import '../styles/primitive-dialog.css'
export { DialogHeader, DialogBody } from '../components/Dialog'

export { DialogTrigger }
export type { DialogProps as DialogPrimitiveProps, DialogTriggerProps as DialogTriggerPrimitiveProps } from 'react-aria-components'
export const DialogOverlay: typeof ModalOverlay = styledPart(ModalOverlay, 'dialog-overlay', {}, { 'data-slot': 'dialog-overlay' })
export const DialogTitle: typeof Heading = styledPart(Heading, 'dialog-title', {}, { slot: 'title', 'data-slot': 'dialog-title' })
const DescriptionId = createContext<((id?: string) => void) | null>(null)
export const DialogDescription = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Text>>(function DialogDescription({ id, ...props }, ref) {
  const generated = useId()
  const register = useContext(DescriptionId)
  const { attach } = useForwardedElement(ref)
  const setRef = useCallback((node: HTMLElement | null) => {
    attach(node)
    register?.(node ? id ?? generated : undefined)
  }, [attach, register, id, generated])
  return <Text {...props} ref={setRef} id={id ?? generated} data-slot="dialog-description" />
})
export const DialogClose = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Button>>(function DialogClose({ variant = 'secondary', ...props }, ref) {
  const visible = useDialogDismissSlot()
  return visible ? <Button {...props} variant={variant} slot="close" ref={ref} data-slot="dialog-close" /> : null
})
export interface DialogProps extends Omit<ComponentPropsWithoutRef<typeof ModalOverlay>, 'children'> {
  children?: ComponentPropsWithoutRef<typeof P>['children']
  showCloseButton?: boolean
  closeLabel?: string
  dialogProps?: Omit<ComponentPropsWithoutRef<typeof P>, 'children'>
  modalProps?: ComponentPropsWithoutRef<typeof Modal>
  overlayProps?: Omit<ComponentPropsWithoutRef<typeof ModalOverlay>, 'children'>
}
export const Dialog = forwardRef<HTMLElement, DialogProps>(function Dialog({
  showCloseButton = true, closeLabel = 'Close', dialogProps, modalProps, overlayProps, className, children, isDismissable = true, ...props
}, ref) {
  const [description, setDescription] = useState<string>()
  return <DialogOverlay {...props} isDismissable={isDismissable} className={typeof className === 'function' ? className : undefined} {...overlayProps}>
    <Modal {...modalProps} className={modalClassName(typeof className === 'string' ? className : undefined, modalProps?.className)} data-slot="dialog-content">
    <P aria-describedby={description} {...dialogProps} ref={ref} data-slot="dialog">{state =>
      <DescriptionId.Provider value={setDescription}><DialogDismissScope>{custom => <>
        {typeof children === 'function' ? children(state) : children}
        {showCloseButton && !custom && <Button slot="close" variant="ghost" size="icon-sm" aria-label={closeLabel} data-slot="dialog-header-close"><Dismiss16Regular aria-hidden="true" /></Button>}
      </>}</DialogDismissScope></DescriptionId.Provider>}
    </P>
  </Modal></DialogOverlay>
})
export const DialogFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'> & { showCloseButton?: boolean; closeLabel?: string; children?: ReactNode }>(function DialogFooter({
  showCloseButton, closeLabel = 'Close', children, ...props
}, ref) {
  return <div {...props} ref={ref} data-slot="dialog-footer">{children}{showCloseButton && <DialogClose>{closeLabel}</DialogClose>}</div>
})
