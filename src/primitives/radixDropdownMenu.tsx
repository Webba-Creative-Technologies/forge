import { makeRadixMenuItems } from './radixMenuItems'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { DropdownMenu as Menu } from 'radix-ui'
import { DropdownMenu as ConfiguredMenu, type DropdownMenuProps as ConfiguredMenuProps } from '../components/Dropdown'
import { styledPart } from './styledPart'
import '../styles/context-menu.css'

export { DropdownMenuShortcut } from './contextMenuParts'
export type DropdownMenuProps = ConfiguredMenuProps | ComponentPropsWithoutRef<typeof Menu.Root>
export function DropdownMenu(props: DropdownMenuProps) {
  return 'trigger' in props ? <ConfiguredMenu {...props} /> : <Menu.Root {...props} />
}
export const DropdownMenuPortal = Menu.Portal
export const DropdownMenuSub = Menu.Sub
export const DropdownMenuRadioGroup = Menu.RadioGroup
export const DropdownMenuTrigger: typeof Menu.Trigger = styledPart(Menu.Trigger, 'dropdown-menu-trigger', {}, { 'data-slot': 'dropdown-menu-trigger' })
export const DropdownMenuGroup: typeof Menu.Group = styledPart(Menu.Group, 'dropdown-menu-group', {}, { 'data-slot': 'dropdown-menu-group' })
export const DropdownMenuSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'dropdown-menu-separator', {}, { 'data-slot': 'dropdown-menu-separator' })

export interface DropdownMenuContentProps extends ComponentPropsWithoutRef<typeof Menu.Content> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuContent({ portalProps, ...props }, ref) {
  return <Menu.Portal {...portalProps}><Menu.Content align="start" sideOffset={4} {...props} ref={ref} data-slot="dropdown-menu-content" /></Menu.Portal>
})

export interface DropdownMenuSubContentProps extends ComponentPropsWithoutRef<typeof Menu.SubContent> {
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const DropdownMenuSubContent = forwardRef<HTMLDivElement, DropdownMenuSubContentProps>(function DropdownMenuSubContent({ portalProps, ...props }, ref) {
  return <Menu.Portal {...portalProps}><Menu.SubContent {...props} ref={ref} data-slot="dropdown-menu-sub-content" /></Menu.Portal>
})

export type {
  MenuLabelProps as DropdownMenuLabelProps,
  MenuItemProps as DropdownMenuItemProps,
  MenuSubTriggerProps as DropdownMenuSubTriggerProps,
  MenuCheckboxItemProps as DropdownMenuCheckboxItemProps,
  MenuRadioItemProps as DropdownMenuRadioItemProps
} from './radixMenuItems'
export const {
  Label: DropdownMenuLabel,
  Item: DropdownMenuItem,
  SubTrigger: DropdownMenuSubTrigger,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioItem: DropdownMenuRadioItem
} = makeRadixMenuItems('dropdown-menu', Menu)
