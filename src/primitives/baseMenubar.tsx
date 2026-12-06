import { makeBaseMenuItems } from './baseMenuItems'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Menubar as Bar } from '@base-ui/react/menubar'
import { Menu } from '@base-ui/react/menu'
import { styledPart } from './styledPart'
import '../styles/context-menu.css'

export { MenubarShortcut } from './contextMenuParts'
export const Menubar: typeof Bar = styledPart(Bar, 'menubar', {}, { 'data-slot': 'menubar' })
export const MenubarMenu = Menu.Root
export const MenubarPortal = Menu.Portal
export const MenubarSub = Menu.SubmenuRoot
export const MenubarRadioGroup = Menu.RadioGroup
export const MenubarTrigger: typeof Menu.Trigger = styledPart(Menu.Trigger, 'menubar-trigger', {}, { 'data-slot': 'menubar-trigger' })
export const MenubarGroup: typeof Menu.Group = styledPart(Menu.Group, 'menubar-group', {}, { 'data-slot': 'menubar-group' })
export const MenubarSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'menubar-separator', {}, { 'data-slot': 'menubar-separator' })

type PositionProps = ComponentPropsWithoutRef<typeof Menu.Positioner>
export interface MenubarContentProps extends ComponentPropsWithoutRef<typeof Menu.Popup>, Pick<PositionProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {
  positionerProps?: PositionProps
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const MenubarContent = forwardRef<HTMLDivElement, MenubarContentProps>(function MenubarContent({
  align = 'start', alignOffset = -4, side = 'bottom', sideOffset = 8, positionerProps, portalProps, ...props
}, ref) {
  return <Menu.Portal {...portalProps}><Menu.Positioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset} {...positionerProps} data-slot="menubar-positioner">
    <Menu.Popup data-slot="menubar-content" {...props} ref={ref} />
  </Menu.Positioner></Menu.Portal>
})
export const MenubarSubContent = forwardRef<HTMLDivElement, MenubarContentProps>(function MenubarSubContent(props, ref) {
  return <MenubarContent alignOffset={-3} side="inline-end" sideOffset={0} {...props} ref={ref} data-slot="menubar-sub-content" />
})

export type {
  MenuLabelProps as MenubarLabelProps,
  MenuItemProps as MenubarItemProps,
  MenuSubTriggerProps as MenubarSubTriggerProps,
  MenuCheckboxItemProps as MenubarCheckboxItemProps,
  MenuRadioItemProps as MenubarRadioItemProps
} from './baseMenuItems'
export const {
  Label: MenubarLabel,
  Item: MenubarItem,
  SubTrigger: MenubarSubTrigger,
  CheckboxItem: MenubarCheckboxItem,
  RadioItem: MenubarRadioItem
} = makeBaseMenuItems('menubar')
