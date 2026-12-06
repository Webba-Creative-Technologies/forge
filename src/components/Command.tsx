import { cloneElement, forwardRef, isValidElement, useCallback, useRef, type ComponentPropsWithoutRef, type HTMLAttributes, type ReactNode } from 'react'
import { Command as Cmdk } from 'cmdk'
import { Search16Regular } from '@fluentui/react-icons'
import type { DialogSurfaceProps } from '../hooks/useOverlayOpen'
import type { DialogDismissProps } from './DialogFooter'
import { useCommandDialog } from '../primitives/commandDialogParts'
import { ModalLayerContext, useModalLayer } from '../hooks/useModalLayer'
import '../styles/command.css'
import { CommandCredit, commandWidth, type CommandAppearanceProps } from './commandAppearance'

export interface CommandProps extends ComponentPropsWithoutRef<typeof Cmdk>, CommandAppearanceProps {}
export const Command = forwardRef<HTMLDivElement, CommandProps>(function Command({ label = 'Search commands', size = 'md', width, attribution, style, children, ...props }, ref) {
  const credit = attribution && <CommandCredit text={attribution} />
  const slotted = props.asChild && isValidElement<{ children?: ReactNode }>(children)
  return <Cmdk label={label} {...props} ref={ref} data-forge-part="command" data-size={size} style={{ width: commandWidth(width), ...style }}>
    {credit && slotted ? cloneElement(children, {}, children.props.children, credit) : credit ? <>{children}{credit}</> : children}
  </Cmdk>
})
export const CommandInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Cmdk.Input>>(function CommandInput(props, ref) {
  // cmdk normally names the field from its root label. An explicitly named
  // input needs the accessible attributes on the slotted control itself.
  const named = !props.asChild && (props['aria-label'] || props['aria-labelledby'])
  return <div data-forge-part="command-input"><Search16Regular aria-hidden="true" />
    {named ? <Cmdk.Input {...props} asChild ref={ref}><input aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} /></Cmdk.Input>
      : <Cmdk.Input {...props} ref={ref} />}
  </div>
})

export const CommandList = Cmdk.List
export const CommandEmpty = Cmdk.Empty
export const CommandGroup = Cmdk.Group
export const CommandSeparator = Cmdk.Separator
export const CommandItem = Cmdk.Item
export const CommandShortcut = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function CommandShortcut(props, ref) {
  return <span {...props} ref={ref} data-forge-part="command-shortcut" />
})

export interface CommandDialogProps extends DialogSurfaceProps, DialogDismissProps {
  title?: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | number
  showCloseButton?: boolean
  fullScreen?: boolean
  closable?: boolean
  ariaLabel?: string
  /** Override the panel width with a preset, pixel width, or CSS length. */
  width?: CommandAppearanceProps['width']
}

export const CommandDialog = forwardRef<HTMLDivElement, CommandDialogProps>(function CommandDialog({
  title = 'Command palette', description = 'Search for a command to run.', ...props
}, ref) {
  const dialog = useCommandDialog({ ...props, title, description })
  const search = useRef<HTMLInputElement | null>(null)
  const attach = useCallback((panel: HTMLDivElement | null) => {
    search.current = panel?.querySelector('[data-forge-part="command-input"] input:not(:disabled)') ?? null
    if (typeof ref === 'function') ref(panel)
    else if (ref) ref.current = panel
  }, [ref])
  const layer = useModalLayer({ open: dialog.open, onClose: dialog.close, closeOnEscape: dialog.closable,
    initialFocus: dialog.initialFocusRef ?? search }, attach)
  if (!dialog.open) return null
  const titleId = dialog.descriptionId + '-title'
  return <div ref={layer.boundaryRef} data-forge-part="command-dialog-overlay"
    style={{ zIndex: 'calc(400 + var(--forge-modal-layer-offset, 0))' }}
    onClick={event => { if (dialog.closable && event.target === event.currentTarget) layer.dismiss() }}>
    <div {...dialog.dom} ref={layer.attachDialog} data-forge-part="command-dialog" role="dialog" aria-modal="true" tabIndex={-1}
      aria-labelledby={dialog.dom['aria-labelledby'] ?? (dialog.dom['aria-label'] ? undefined : titleId)}
      aria-describedby={dialog.dom['aria-describedby'] ?? dialog.descriptionId}>
      <h2 id={titleId} data-forge-part="command-dialog-label">{title}</h2>
      <p id={dialog.descriptionId} data-forge-part="command-dialog-label">{description}</p>
      <ModalLayerContext.Provider value={layer.id}>{dialog.content}</ModalLayerContext.Provider>
    </div>
  </div>
})
