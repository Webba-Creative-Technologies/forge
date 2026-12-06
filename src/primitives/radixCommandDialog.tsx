import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Dialog } from 'radix-ui'
import type { CommandDialogProps as ForgeProps } from '../components/Command'
import { useCommandDialog } from './commandDialogParts'

export interface CommandDialogProps extends ForgeProps {
  modal?: boolean
  contentProps?: Omit<ComponentPropsWithoutRef<typeof Dialog.Content>, 'children'>
  portalProps?: ComponentPropsWithoutRef<typeof Dialog.Portal>
}
export const CommandDialog = forwardRef<HTMLDivElement, CommandDialogProps>(function CommandDialog({ modal, contentProps, portalProps, ...props }, ref) {
  const d = useCommandDialog(props)
  return <Dialog.Root modal={modal} open={d.open} onOpenChange={d.setOpen}>
    <Dialog.Portal {...portalProps}><Dialog.Overlay data-forge-part="command-dialog-overlay" />
      <Dialog.Content {...d.dom} {...contentProps} ref={ref} data-forge-part="command-dialog"
        onOpenAutoFocus={event => {
          d.opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          contentProps?.onOpenAutoFocus?.(event)
          const search = event.currentTarget instanceof HTMLElement
            ? event.currentTarget.querySelector<HTMLElement>('[data-forge-part="command-input"] input:not(:disabled)') : null
          const target = d.initialFocusRef?.current ?? search
          if (!event.defaultPrevented && target) { event.preventDefault(); target.focus({ preventScroll: true }) }
        }}
        onCloseAutoFocus={event => {
          contentProps?.onCloseAutoFocus?.(event)
          if (!event.defaultPrevented && d.opener.current?.isConnected) { event.preventDefault(); d.opener.current.focus() }
        }}
        onEscapeKeyDown={event => { contentProps?.onEscapeKeyDown?.(event); if (!d.closable) event.preventDefault() }}
        onInteractOutside={event => { contentProps?.onInteractOutside?.(event); if (!d.closable) event.preventDefault() }}>
        <Dialog.Title data-forge-part="command-dialog-label">{d.title}</Dialog.Title>
        <Dialog.Description data-forge-part="command-dialog-label">{d.description}</Dialog.Description>
        {d.content}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
})
