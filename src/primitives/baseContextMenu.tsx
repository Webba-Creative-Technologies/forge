import { makeBaseMenuItems } from './baseMenuItems'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ContextMenu as Menu } from '@base-ui/react/context-menu'
import type { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { styledPart } from './styledPart'
import { openContextMenuFromKey } from './contextMenuParts'
import '../styles/context-menu.css'

export { ContextMenuShortcut } from './contextMenuParts'
export type ContextMenuProps<Payload = unknown> = Omit<Menu.Root.Props, 'children'> &
  Pick<MenuPrimitive.Root.Props<Payload>, 'children' | 'handle' | 'triggerId' | 'defaultTriggerId'>
// Base UI's context root forwards its props to Menu.Root, which owns the trigger handle and payload.
export const ContextMenu = Menu.Root as <Payload = unknown>(props: ContextMenuProps<Payload>) => ReturnType<typeof Menu.Root>
export const ContextMenuPortal = Menu.Portal
export const ContextMenuSub = Menu.SubmenuRoot
export const ContextMenuRadioGroup = Menu.RadioGroup
export const ContextMenuTrigger = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Menu.Trigger>>(function ContextMenuTrigger({ onKeyDown, ...props }, ref) {
  return <Menu.Trigger tabIndex={0} {...props} ref={ref} data-slot="context-menu-trigger" data-forge-part="context-menu-trigger"
    onKeyDown={event => { onKeyDown?.(event); openContextMenuFromKey(event) }} />
})
export const ContextMenuGroup: typeof Menu.Group = styledPart(Menu.Group, 'context-menu-group', {}, { 'data-slot': 'context-menu-group' })
export const ContextMenuSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'context-menu-separator', {}, { 'data-slot': 'context-menu-separator' })

type PositionProps = ComponentPropsWithoutRef<typeof Menu.Positioner>
export interface ContextMenuContentProps extends ComponentPropsWithoutRef<typeof Menu.Popup>, Pick<PositionProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {
  positionerProps?: PositionProps
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(function ContextMenuContent({
  align = 'start', alignOffset = 4, side = 'right', sideOffset = 0, positionerProps, portalProps, ...props
}, ref) {
  return <Menu.Portal {...portalProps}><Menu.Positioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset} {...positionerProps} data-slot="context-menu-positioner">
    <Menu.Popup data-slot="context-menu-content" {...props} ref={ref} />
  </Menu.Positioner></Menu.Portal>
})
export const ContextMenuSubContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(function ContextMenuSubContent(props, ref) {
  return <ContextMenuContent {...props} ref={ref} data-slot="context-menu-sub-content" />
})

export type {
  MenuLabelProps as ContextMenuLabelProps,
  MenuItemProps as ContextMenuItemProps,
  MenuSubTriggerProps as ContextMenuSubTriggerProps,
  MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
  MenuRadioItemProps as ContextMenuRadioItemProps
} from './baseMenuItems'
export const {
  Label: ContextMenuLabel,
  Item: ContextMenuItem,
  SubTrigger: ContextMenuSubTrigger,
  CheckboxItem: ContextMenuCheckboxItem,
  RadioItem: ContextMenuRadioItem
} = makeBaseMenuItems('context-menu')
