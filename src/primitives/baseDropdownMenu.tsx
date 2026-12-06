import { makeBaseMenuItems } from './baseMenuItems'
import { forwardRef, useRef, type ComponentPropsWithoutRef } from 'react'
import { Menu } from '@base-ui/react/menu'
import { DropdownMenu as ConfiguredMenu, type DropdownMenuProps as ConfiguredMenuProps } from '../components/Dropdown'
import { styledPart } from './styledPart'
import '../styles/context-menu.css'

export { DropdownMenuShortcut } from './contextMenuParts'
export type DropdownMenuProps<Payload = unknown> = ConfiguredMenuProps | Menu.Root.Props<Payload>
export function DropdownMenu<Payload>(props: DropdownMenuProps<Payload>) {
  return 'trigger' in props ? <ConfiguredMenu {...props} /> : <Menu.Root {...props} />
}
export const DropdownMenuPortal = Menu.Portal
export const DropdownMenuSub = Menu.SubmenuRoot
export const DropdownMenuRadioGroup = Menu.RadioGroup
export const DropdownMenuTrigger = forwardRef<HTMLButtonElement, Menu.Trigger.Props>(function DropdownMenuTrigger({
  onPointerDown, onMouseDown, ...props
}, ref) {
  const unknownPointer = useRef(false)
  return <Menu.Trigger data-slot="dropdown-menu-trigger" {...props} data-forge-part="dropdown-menu-trigger" ref={ref}
    onPointerDown={event => {
      unknownPointer.current = !event.pointerType
      onPointerDown?.(event)
    }}
    onMouseDown={event => {
      onMouseDown?.(event)
      // When the device type is unknown Base UI handles the subsequent click.
      // Let that click toggle once instead of also toggling on mousedown.
      if (unknownPointer.current) {
        unknownPointer.current = false
        event.preventBaseUIHandler()
      }
    }}
  />
}) as typeof Menu.Trigger
export const DropdownMenuGroup: typeof Menu.Group = styledPart(Menu.Group, 'dropdown-menu-group', {}, { 'data-slot': 'dropdown-menu-group' })
export const DropdownMenuSeparator: typeof Menu.Separator = styledPart(Menu.Separator, 'dropdown-menu-separator', {}, { 'data-slot': 'dropdown-menu-separator' })

type PositionProps = ComponentPropsWithoutRef<typeof Menu.Positioner>
export interface DropdownMenuContentProps extends ComponentPropsWithoutRef<typeof Menu.Popup>, Pick<PositionProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {
  positionerProps?: PositionProps
  portalProps?: ComponentPropsWithoutRef<typeof Menu.Portal>
}
export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuContent({
  align = 'start', alignOffset = 0, side = 'bottom', sideOffset = 4, positionerProps, portalProps, ...props
}, ref) {
  return <Menu.Portal {...portalProps}><Menu.Positioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset} {...positionerProps} data-slot="dropdown-menu-positioner">
    <Menu.Popup data-slot="dropdown-menu-content" {...props} ref={ref} />
  </Menu.Positioner></Menu.Portal>
})
export const DropdownMenuSubContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuSubContent(props, ref) {
  return <DropdownMenuContent alignOffset={-3} side="right" sideOffset={0} {...props} ref={ref} data-slot="dropdown-menu-sub-content" />
})

export type {
  MenuLabelProps as DropdownMenuLabelProps,
  MenuItemProps as DropdownMenuItemProps,
  MenuSubTriggerProps as DropdownMenuSubTriggerProps,
  MenuCheckboxItemProps as DropdownMenuCheckboxItemProps,
  MenuRadioItemProps as DropdownMenuRadioItemProps
} from './baseMenuItems'
export const {
  Label: DropdownMenuLabel,
  Item: DropdownMenuItem,
  SubTrigger: DropdownMenuSubTrigger,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioItem: DropdownMenuRadioItem
} = makeBaseMenuItems('dropdown-menu')
