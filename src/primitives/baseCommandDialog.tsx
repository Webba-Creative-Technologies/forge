import { forwardRef, useRef, type ComponentPropsWithoutRef } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import type { CommandDialogProps as ForgeProps } from '../components/Command'
import { useCommandDialog } from './commandDialogParts'

type RootOptions = Omit<Dialog.Root.Props, 'children' | 'open' | 'defaultOpen' | 'onOpenChange'>
export interface CommandDialogProps extends Omit<ForgeProps, 'onOpenChange'>, RootOptions {
  onOpenChange?: Dialog.Root.Props['onOpenChange']
  rootProps?: RootOptions
  popupProps?: Omit<ComponentPropsWithoutRef<typeof Dialog.Popup>, 'children'>
  portalProps?: ComponentPropsWithoutRef<typeof Dialog.Portal>
}
export const CommandDialog = forwardRef<HTMLDivElement, CommandDialogProps>(function CommandDialog({
  rootProps, popupProps, portalProps, actionsRef = rootProps?.actionsRef, defaultTriggerId = rootProps?.defaultTriggerId,
  disablePointerDismissal = rootProps?.disablePointerDismissal, handle = rootProps?.handle, modal = rootProps?.modal,
  onOpenChangeComplete = rootProps?.onOpenChangeComplete, triggerId = rootProps?.triggerId, onOpenChange, ...props
}, ref) {
  const fallbackActions = useRef<Dialog.Root.Actions>(null)
  const actions = actionsRef ?? fallbackActions
  const d = useCommandDialog(props, () => actions.current?.close())
  return <Dialog.Root actionsRef={actions} open={d.open} defaultTriggerId={defaultTriggerId} triggerId={triggerId}
    handle={handle} modal={modal} onOpenChangeComplete={onOpenChangeComplete} disablePointerDismissal={!d.closable || disablePointerDismissal}
    onOpenChange={(next, event) => {
      if (!d.closable && event.reason === 'escape-key') { event.cancel(); return }
      onOpenChange?.(next, event)
      if (!event.isCanceled) d.setOpen(next)
    }}>
    <Dialog.Portal {...portalProps}><Dialog.Backdrop data-forge-part="command-dialog-overlay" />
      <Dialog.Popup initialFocus={d.initialFocusRef} {...d.dom} {...popupProps} ref={ref} data-forge-part="command-dialog">
        <Dialog.Title data-forge-part="command-dialog-label">{d.title}</Dialog.Title>
        <Dialog.Description data-forge-part="command-dialog-label">{d.description}</Dialog.Description>
        {d.content}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
})
