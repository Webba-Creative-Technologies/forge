import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Checkmark16Regular, ChevronRight16Regular } from '@fluentui/react-icons'
import type { ContextMenuItemAppearance as MenuItemAppearance } from './contextMenuParts'
import type { ContextMenu as Menu } from 'radix-ui'

export type MenuLabelProps = ComponentPropsWithoutRef<typeof Menu.Label> & Pick<MenuItemAppearance, 'inset'>
export type MenuItemProps = ComponentPropsWithoutRef<typeof Menu.Item> & MenuItemAppearance
export type MenuSubTriggerProps = ComponentPropsWithoutRef<typeof Menu.SubTrigger> & MenuItemAppearance
export type MenuCheckboxItemProps = ComponentPropsWithoutRef<typeof Menu.CheckboxItem> & MenuItemAppearance
export type MenuRadioItemProps = ComponentPropsWithoutRef<typeof Menu.RadioItem> & MenuItemAppearance

export function makeRadixMenuItems(prefix: 'context-menu' | 'dropdown-menu' | 'menubar', Menu: Pick<typeof import('radix-ui').ContextMenu, 'Label' | 'Item' | 'SubTrigger' | 'CheckboxItem' | 'RadioItem' | 'ItemIndicator'>) {
  const Label = forwardRef<HTMLDivElement, MenuLabelProps>(function MenuLabel(
    { inset, children, ...props }, ref
  ) {
    return <Menu.Label {...props} ref={ref} data-slot={prefix + '-label'} data-inset={inset || undefined}>{children}</Menu.Label>
  })

  const Item = forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem(
    { inset, variant = 'default', children, ...props }, ref
  ) {
    return <Menu.Item {...props} ref={ref} data-slot={prefix + '-item'} data-inset={inset || undefined} data-variant={variant}>{children}</Menu.Item>
  })

  const SubTrigger = forwardRef<HTMLDivElement, MenuSubTriggerProps>(function MenuSubTrigger(
    { inset, variant, children, ...props }, ref
  ) {
    if (props.asChild) return <Menu.SubTrigger {...props} ref={ref} data-slot={prefix + '-sub-trigger'} data-inset={inset || undefined} data-variant={variant}>{children}</Menu.SubTrigger>
    return <Menu.SubTrigger {...props} ref={ref} data-slot={prefix + '-sub-trigger'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <ChevronRight16Regular data-slot={prefix + '-chevron'} aria-hidden="true" />
    </Menu.SubTrigger>
  })

  const CheckboxItem = forwardRef<HTMLDivElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
    { inset, variant, children, ...props }, ref
  ) {
    if (props.asChild) return <Menu.CheckboxItem {...props} ref={ref} data-slot={prefix + '-checkbox-item'} data-inset={inset || undefined} data-variant={variant}>{children}</Menu.CheckboxItem>
    return <Menu.CheckboxItem {...props} ref={ref} data-slot={prefix + '-checkbox-item'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <Menu.ItemIndicator data-slot={prefix + '-checkbox-item-indicator'}>
        <Checkmark16Regular aria-hidden="true" />
      </Menu.ItemIndicator>
    </Menu.CheckboxItem>
  })

  const RadioItem = forwardRef<HTMLDivElement, MenuRadioItemProps>(function MenuRadioItem(
    { inset, variant, children, ...props }, ref
  ) {
    if (props.asChild) return <Menu.RadioItem {...props} ref={ref} data-slot={prefix + '-radio-item'} data-inset={inset || undefined} data-variant={variant}>{children}</Menu.RadioItem>
    return <Menu.RadioItem {...props} ref={ref} data-slot={prefix + '-radio-item'} data-inset={inset || undefined} data-variant={variant}>
      {children}
      <Menu.ItemIndicator data-slot={prefix + '-radio-item-indicator'}>
        <Checkmark16Regular aria-hidden="true" />
      </Menu.ItemIndicator>
    </Menu.RadioItem>
  })
  return { Label, Item, SubTrigger, CheckboxItem, RadioItem }
}
