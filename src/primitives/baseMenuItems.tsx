import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Checkmark16Regular, ChevronRight16Regular } from '@fluentui/react-icons'
import type { ContextMenuItemAppearance as MenuItemAppearance } from './contextMenuParts'
import { Menu } from '@base-ui/react/menu'

export type MenuLabelProps = ComponentPropsWithoutRef<typeof Menu.GroupLabel> & Pick<MenuItemAppearance, 'inset'>
export type MenuItemProps = ComponentPropsWithoutRef<typeof Menu.Item> & MenuItemAppearance
export type MenuSubTriggerProps = ComponentPropsWithoutRef<typeof Menu.SubmenuTrigger> & MenuItemAppearance
export type MenuCheckboxItemProps = ComponentPropsWithoutRef<typeof Menu.CheckboxItem> & MenuItemAppearance
export type MenuRadioItemProps = ComponentPropsWithoutRef<typeof Menu.RadioItem> & MenuItemAppearance

export function makeBaseMenuItems(prefix: 'context-menu' | 'dropdown-menu' | 'menubar') {
  const Label = forwardRef<HTMLDivElement, MenuLabelProps>(function MenuLabel(
    { inset, children, ...props }, ref
  ) {
    return <Menu.GroupLabel {...props} ref={ref} data-slot={prefix + '-label'} data-inset={inset || undefined}>{children}</Menu.GroupLabel>
  })

  const Item = forwardRef<HTMLElement, MenuItemProps>(function MenuItem(
    { inset, variant = 'default', children, ...props }, ref
  ) {
    return <Menu.Item {...props} ref={ref} data-slot={prefix + '-item'} data-inset={inset || undefined} data-variant={variant}>{children}</Menu.Item>
  })

  const SubTrigger = forwardRef<HTMLDivElement, MenuSubTriggerProps>(function MenuSubTrigger(
    { inset, variant, children, ...props }, ref
  ) {
    return <Menu.SubmenuTrigger {...props} ref={ref} data-slot={prefix + '-sub-trigger'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <ChevronRight16Regular data-slot={prefix + '-chevron'} aria-hidden="true" />
    </Menu.SubmenuTrigger>
  })

  const CheckboxItem = forwardRef<HTMLDivElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
    { inset, variant, children, ...props }, ref
  ) {
    return <Menu.CheckboxItem {...props} ref={ref} data-slot={prefix + '-checkbox-item'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <Menu.CheckboxItemIndicator data-slot={prefix + '-checkbox-item-indicator'}>
        <Checkmark16Regular aria-hidden="true" />
      </Menu.CheckboxItemIndicator>
    </Menu.CheckboxItem>
  })

  const RadioItem = forwardRef<HTMLDivElement, MenuRadioItemProps>(function MenuRadioItem(
    { inset, variant, children, ...props }, ref
  ) {
    return <Menu.RadioItem {...props} ref={ref} data-slot={prefix + '-radio-item'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <Menu.RadioItemIndicator data-slot={prefix + '-radio-item-indicator'}>
        <Checkmark16Regular aria-hidden="true" />
      </Menu.RadioItemIndicator>
    </Menu.RadioItem>
  })
  return { Label, Item, SubTrigger, CheckboxItem, RadioItem }
}
