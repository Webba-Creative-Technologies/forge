import { makeRadixMenuItems } from './radixMenuItems'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ContextMenu as Menu } from 'radix-ui'
import { styledPart } from './styledPart'
import { openContextMenuFromKey } from './contextMenuParts'
import { useContextSubmenuBounds } from '../hooks/useContextSubmenuBounds'
import '../styles/context-menu.css'

export { ContextMenuShortcut } from './contextMenuParts'
export const ContextMenu = Menu.Root
export const ContextMenuPortal = Menu.Portal
export const ContextMenuSub = Menu.Sub
export const ContextMenuRadioGroup = Menu.RadioGroup
export const ContextMenuTrigger = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<typeof Menu.Trigger>>(function ContextMenuTrigger({ onKeyDown, disabled, ...props }, ref) {
  return <Menu.Trigger tabIndex={disabled ? undefined : 0} {...props} disabled={disabled} ref={ref} data-slot="context-menu-trigger" data-forge-part="context-menu-trigger"
    onKeyDown={event => { onKeyDown?.(event); if (!disabled) openContextMenuFromKey(event) }} />
})
export const ContextMenuGroup: typeof Menu.Group = styledPart(Menu.Group, 'context-menu-group', {}, { 'data-slot': 'context-menu-group' })
export const ContextMenuSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'context-menu-separator', {}, { 'data-slot': 'context-menu-separator' })

export interface ContextMenuContentProps extends ComponentPropsWithoutRef<typeof Menu.Content> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(function ContextMenuContent({ portalProps, ...props }, ref) {
  return <Menu.Portal {...portalProps}><Menu.Content {...props} ref={ref} data-slot="context-menu-content" /></Menu.Portal>
})

export interface ContextMenuSubContentProps extends ComponentPropsWithoutRef<typeof Menu.SubContent> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const ContextMenuSubContent = forwardRef<HTMLDivElement, ContextMenuSubContentProps>(function ContextMenuSubContent({ portalProps, ...props }, ref) {
  const attach = useContextSubmenuBounds(ref)
  return <Menu.Portal {...portalProps}><Menu.SubContent {...props} ref={attach} data-slot="context-menu-sub-content" /></Menu.Portal>
})

export type {
  MenuLabelProps as ContextMenuLabelProps,
  MenuItemProps as ContextMenuItemProps,
  MenuSubTriggerProps as ContextMenuSubTriggerProps,
  MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
  MenuRadioItemProps as ContextMenuRadioItemProps
} from './radixMenuItems'
export const {
  Label: ContextMenuLabel,
  Item: ContextMenuItem,
  SubTrigger: ContextMenuSubTrigger,
  CheckboxItem: ContextMenuCheckboxItem,
  RadioItem: ContextMenuRadioItem
} = makeRadixMenuItems('context-menu', Menu)
