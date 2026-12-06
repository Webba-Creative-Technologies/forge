import { forwardRef, useCallback, type ComponentPropsWithoutRef } from 'react'
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components/Modal'
import type { CommandDialogProps as ForgeProps } from '../components/Command'
import { useCommandDialog } from './commandDialogParts'

type OverlayOptions = ComponentPropsWithoutRef<typeof ModalOverlay>
export interface CommandDialogProps extends Omit<ForgeProps, 'style'>, Omit<OverlayOptions, keyof ForgeProps | 'isOpen'> {
  style?: OverlayOptions['style']
  overlayProps?: Omit<ComponentPropsWithoutRef<typeof ModalOverlay>, 'children' | 'isOpen' | 'defaultOpen' | 'onOpenChange'>
  dialogProps?: Omit<ComponentPropsWithoutRef<typeof Dialog>, 'children'>
}
export const CommandDialog = forwardRef<HTMLElement, CommandDialogProps>(function CommandDialog({ overlayProps, dialogProps, style, ...props }, ref) {
  const d = useCommandDialog({ ...props, style: typeof style === 'function' ? undefined : style })
  const { id, className, style: panelStyle, 'aria-label': label, 'aria-labelledby': labelledBy,
    'aria-describedby': describedBy, ...overlayAttributes } = d.dom
  const focusRef = d.initialFocusRef
  const attach = useCallback((node: HTMLElement | null) => {
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
    const target = focusRef?.current ?? node?.querySelector<HTMLInputElement>('[data-forge-part="command-input"] input:not(:disabled)')
    if (node && target) target.focus({ preventScroll: true })
  }, [ref, focusRef])
  return <ModalOverlay isDismissable={d.closable} isKeyboardDismissDisabled={!d.closable} {...overlayAttributes}
    style={typeof style === 'function' ? style : undefined} {...overlayProps}
    isOpen={d.open} onOpenChange={d.setOpen} data-forge-part="command-dialog-overlay">
    <Modal style={panelStyle} className={className} data-forge-part="command-dialog">
      <Dialog id={id} aria-label={label} aria-labelledby={labelledBy}
        aria-describedby={describedBy ?? d.descriptionId} {...dialogProps} ref={attach}>
        <Heading slot="title" data-forge-part="command-dialog-label">{d.title}</Heading>
        <p id={d.descriptionId} data-forge-part="command-dialog-label">{d.description}</p>
        {d.content}
      </Dialog>
    </Modal>
  </ModalOverlay>
})
