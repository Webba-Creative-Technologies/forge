import { makeRadixMenuItems } from './radixMenuItems'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Menubar as Menu } from 'radix-ui'
import { styledPart } from './styledPart'
import { useContextSubmenuBounds } from '../hooks/useContextSubmenuBounds'
import '../styles/context-menu.css'

export { MenubarShortcut } from './contextMenuParts'
export const Menubar: typeof Menu.Root = styledPart(Menu.Root, 'menubar', {}, { 'data-slot': 'menubar' })
export const MenubarMenu = Menu.Menu
export const MenubarPortal = Menu.Portal
export const MenubarSub = Menu.Sub
export const MenubarRadioGroup = Menu.RadioGroup
export const MenubarTrigger: typeof Menu.Trigger = styledPart(Menu.Trigger, 'menubar-trigger', {}, { 'data-slot': 'menubar-trigger' })
export const MenubarGroup: typeof Menu.Group = styledPart(Menu.Group, 'menubar-group', {}, { 'data-slot': 'menubar-group' })
export const MenubarSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'menubar-separator', {}, { 'data-slot': 'menubar-separator' })

export interface MenubarContentProps extends ComponentPropsWithoutRef<typeof Menu.Content> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const MenubarContent = forwardRef<HTMLDivElement, MenubarContentProps>(function MenubarContent({ portalProps, ...props }, ref) {
  return <Menu.Portal {...portalProps}><Menu.Content align="start" alignOffset={-4} sideOffset={8} {...props} ref={ref} data-slot="menubar-content" /></Menu.Portal>
})

export interface MenubarSubContentProps extends ComponentPropsWithoutRef<typeof Menu.SubContent> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const MenubarSubContent = forwardRef<HTMLDivElement, MenubarSubContentProps>(function MenubarSubContent({ portalProps, ...props }, ref) {
  const attach = useContextSubmenuBounds(ref, props.avoidCollisions !== false)
  return <Menu.Portal {...portalProps}><Menu.SubContent {...props} ref={attach} data-slot="menubar-sub-content" /></Menu.Portal>
})

export type {
  MenuLabelProps as MenubarLabelProps,
  MenuItemProps as MenubarItemProps,
  MenuSubTriggerProps as MenubarSubTriggerProps,
  MenuCheckboxItemProps as MenubarCheckboxItemProps,
  MenuRadioItemProps as MenubarRadioItemProps
} from './radixMenuItems'
export const {
  Label: MenubarLabel,
  Item: MenubarItem,
  SubTrigger: MenubarSubTrigger,
  CheckboxItem: MenubarCheckboxItem,
  RadioItem: MenubarRadioItem
} = makeRadixMenuItems('menubar', Menu)
