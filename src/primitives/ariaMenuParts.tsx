import { forwardRef, useCallback, type AriaAttributes, type ComponentPropsWithoutRef, type ForwardedRef, type RefAttributes } from 'react'
import { composeRenderProps, Header, Menu, MenuItem, MenuSection, Popover, Separator, SubmenuTrigger,
  type MenuItemProps, type MenuProps } from 'react-aria-components'
import { Checkmark16Regular, ChevronRight16Regular } from '@fluentui/react-icons'
import type { ContextMenuItemAppearance } from './contextMenuParts'
import { styledPart } from './styledPart'
import { useContextSubmenuBounds } from '../hooks/useContextSubmenuBounds'
import { useForwardedElement } from '../hooks/useForwardedElement'

type PopoverProps = ComponentPropsWithoutRef<typeof Popover>
export interface MenuPartProps<T extends object> extends MenuProps<T>, Pick<PopoverProps, 'placement' | 'crossOffset' | 'offset'> {
  popoverProps?: Omit<PopoverProps, 'children'>
  'data-slot'?: string
}
export type MenuPartItemProps<T extends object> = MenuItemProps<T> & ContextMenuItemAppearance & Pick<AriaAttributes, 'aria-keyshortcuts'>

export function makeAriaMenu(prefix: 'context-menu' | 'dropdown-menu') {
  function MenuSurface<T extends object>({
    placement = 'bottom start', crossOffset, offset = 4, popoverProps, 'data-slot': slot = prefix + '-content', ...props
  }: MenuPartProps<T>, ref: ForwardedRef<HTMLDivElement>) {
    return <Popover placement={placement} crossOffset={crossOffset} offset={offset} {...popoverProps} data-slot={slot}>
      <Menu {...props} ref={ref} />
    </Popover>
  }
  const MenuPart = forwardRef(MenuSurface) as <T extends object>(props: MenuPartProps<T> & RefAttributes<HTMLDivElement>) => React.ReactElement
  const MenuPartSub = SubmenuTrigger
  const MenuPartGroup: typeof MenuSection = styledPart(MenuSection, prefix + '-group', {}, { 'data-slot': prefix + '-group' })
  const MenuPartSeparator: typeof Separator = styledPart(Separator, prefix + '-separator', {}, { 'data-slot': prefix + '-separator' })
  const MenuPartLabel = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Header> & { inset?: boolean }>(function MenuPartLabel({ inset, ...props }, ref) {
    return <Header {...props} ref={ref} data-slot={prefix + '-label'} data-inset={inset || undefined} />
  })
  function SubMenuSurface<T extends object>(props: MenuPartProps<T>, ref: ForwardedRef<HTMLDivElement>) {
    const attach = useContextSubmenuBounds(ref, prefix === 'context-menu')
    return <MenuPart ref={attach} placement="end top" offset={0} crossOffset={-3} {...props} data-slot={prefix + '-sub-content'} />
  }
  const MenuPartSubContent = forwardRef(SubMenuSurface) as typeof MenuPart
  function Item<T extends object>({ children, inset, variant = 'default', 'aria-keyshortcuts': shortcuts, ...props }: MenuPartItemProps<T>, ref: ForwardedRef<HTMLDivElement>) {
    const { attach } = useForwardedElement(ref)
    const connect = useCallback((element: HTMLDivElement | null) => {
      // RAC filters aria-keyshortcuts from the DOM props of collection items.
      if (shortcuts) element?.setAttribute('aria-keyshortcuts', shortcuts)
      else element?.removeAttribute('aria-keyshortcuts')
      attach(element)
    }, [attach, shortcuts])
    return <MenuItem textValue={typeof children === 'string' ? children : undefined} {...props} ref={connect} data-slot={prefix + '-item'} data-inset={inset || undefined} data-variant={variant}>
      {composeRenderProps(children, (content, { isSelected, selectionMode }) => <>{content}{isSelected && <Checkmark16Regular aria-hidden="true" data-slot={selectionMode === 'single' ? prefix + '-radio-item-indicator' : prefix + '-checkbox-item-indicator'} />}</>)}
    </MenuItem>
  }
  const MenuPartItem = forwardRef(Item) as <T extends object>(props: MenuPartItemProps<T> & RefAttributes<HTMLDivElement>) => React.ReactElement
  function MenuPartSubTrigger<T extends object>({ children, inset, ...props }: MenuItemProps<T> & { inset?: boolean }) {
    return <MenuItem textValue={typeof children === 'string' ? children : undefined} {...props} data-slot={prefix + '-sub-trigger'} data-inset={inset || undefined}>
      {composeRenderProps(children, content => <>{content}<ChevronRight16Regular aria-hidden="true" data-slot={prefix + '-chevron'} /></>)}
    </MenuItem>
  }
  return { MenuPart, MenuPartSub, MenuPartGroup, MenuPartSeparator, MenuPartLabel, MenuPartSubContent, MenuPartItem, MenuPartSubTrigger }
}
