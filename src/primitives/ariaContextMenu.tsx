import { Children, cloneElement, isValidElement, type ComponentPropsWithoutRef, type HTMLAttributes, type KeyboardEvent } from 'react'
import { MenuTrigger } from 'react-aria-components'
import { makeAriaMenu } from './ariaMenuParts'
import { openContextMenuFromKey } from './contextMenuParts'
import '../styles/context-menu.css'
export { ContextMenuShortcut } from './contextMenuParts'
export type {
  MenuPartProps as ContextMenuProps,
  MenuPartItemProps as ContextMenuItemProps
} from './ariaMenuParts'
export function ContextMenuTrigger({ children, ...props }: Omit<ComponentPropsWithoutRef<typeof MenuTrigger>, 'trigger'>) {
  return <MenuTrigger {...props} trigger="contextMenu">{Children.map(children, (child, index) => {
    if (index !== 0 || !isValidElement<HTMLAttributes<HTMLElement>>(child)) return child
    return cloneElement(child, { onKeyDown: (event: KeyboardEvent<HTMLElement>) => { child.props.onKeyDown?.(event); openContextMenuFromKey(event) } })
  })}</MenuTrigger>
}
export const {
  MenuPart: ContextMenu,
  MenuPartSub: ContextMenuSub,
  MenuPartGroup: ContextMenuGroup,
  MenuPartSeparator: ContextMenuSeparator,
  MenuPartLabel: ContextMenuLabel,
  MenuPartSubContent: ContextMenuSubContent,
  MenuPartItem: ContextMenuItem,
  MenuPartSubTrigger: ContextMenuSubTrigger
} = makeAriaMenu('context-menu')
