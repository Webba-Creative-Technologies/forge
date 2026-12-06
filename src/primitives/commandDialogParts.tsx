import { useId, useRef, type CSSProperties } from 'react'
import { Kbd } from '../components/Typography'
import { DialogFooter } from '../components/DialogFooter'
import type { CommandDialogProps } from '../components/Command'
import { commandWidth } from '../components/commandAppearance'
import { useOverlayOpen } from '../hooks/useOverlayOpen'

export function useCommandDialog<Props extends CommandDialogProps>({
  title = 'Command Palette', description = 'Search for a command to run...', children, footer,
  showCloseButton = false, dismissAction = showCloseButton ? 'header' : 'none', dismissLabel = 'Close',
  size = 'md', width, fullScreen, closable = true, ariaLabel, initialFocusRef,
  open, defaultOpen, onOpenChange, style, ...dom
}: Props, requestDismiss?: () => void) {
  const state = useOverlayOpen({ open, defaultOpen, onOpenChange })
  const dismiss = requestDismiss ?? state.close
  const descriptionId = useId()
  const opener = useRef<HTMLElement | null>(null)
  const dimensions: CSSProperties = fullScreen ? { insetBlockStart: 0, width: '100vw', height: '100dvh', maxHeight: '100dvh', borderRadius: 0 }
    : { width: commandWidth(width) ?? (typeof size === 'number' ? size : { sm: 380, md: 480, lg: 600 }[size]), maxWidth: 'calc(100vw - 2rem)' }
  return {
    ...state, title, description, descriptionId, closable, initialFocusRef, opener,
    dom: { 'aria-label': ariaLabel, ...dom, style: { ...dimensions, ...style } },
    content: <>
      {children}
      {dismissAction === 'header' && <button type="button" data-forge-part="command-dialog-dismiss" aria-label={dismissLabel} onClick={dismiss}>
        <Kbd>ESC</Kbd>
      </button>}
      {(footer || dismissAction === 'footer') && <DialogFooter inset dismiss={dismissAction === 'footer' ? { label: dismissLabel, onDismiss: dismiss } : undefined}>{footer}</DialogFooter>}
    </>
  }
}
