import { MenuTrigger } from 'react-aria-components'
import { forwardRef, type ForwardedRef, type RefAttributes } from 'react'
import { makeAriaMenu, type MenuPartProps } from './ariaMenuParts'
import { DropdownMenu as ConfiguredMenu, type DropdownMenuProps as ConfiguredMenuProps } from '../components/Dropdown'
import '../styles/context-menu.css'
export { DropdownMenuShortcut } from './contextMenuParts'
export type { MenuPartItemProps as DropdownMenuItemProps } from './ariaMenuParts'
export { MenuTrigger as DropdownMenuTrigger }
const { MenuPart: CollectionMenu, ...parts } = makeAriaMenu('dropdown-menu')
export const {
  MenuPartSub: DropdownMenuSub,
  MenuPartGroup: DropdownMenuGroup,
  MenuPartSeparator: DropdownMenuSeparator,
  MenuPartLabel: DropdownMenuLabel,
  MenuPartSubContent: DropdownMenuSubContent,
  MenuPartItem: DropdownMenuItem,
  MenuPartSubTrigger: DropdownMenuSubTrigger
} = parts

export type DropdownMenuProps<T extends object = object> = ConfiguredMenuProps | MenuPartProps<T>
function MenuSurface<T extends object>(props: DropdownMenuProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  return 'trigger' in props ? <ConfiguredMenu {...props} /> : <CollectionMenu {...props} ref={ref} />
}
export const DropdownMenu = forwardRef(MenuSurface) as <T extends object>(
  props: ConfiguredMenuProps | (MenuPartProps<T> & RefAttributes<HTMLDivElement>)
) => React.ReactElement
