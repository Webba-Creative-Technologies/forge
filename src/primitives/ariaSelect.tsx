import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type ReactElement, type RefAttributes } from 'react'
import { Button, Input, SearchField, ListBox, ListBoxSection, ListBoxItem, Header, Popover, Select as Root, SelectValue as Value, Separator, type ListBoxItemProps, type SelectValueProps } from 'react-aria-components'
import { Checkmark16Regular, ChevronDown16Regular, Search16Regular } from '@fluentui/react-icons'
import { styledPart } from './styledPart'
import '../styles/select.css'

export const Select: typeof Root = styledPart(Root, 'select', {}, { 'data-slot': 'select' })
export const SelectGroup: typeof ListBoxSection = styledPart(ListBoxSection, 'select-group', {}, { 'data-slot': 'select-group' })
export const SelectList: typeof ListBox = styledPart(ListBox, 'select-list', {}, { 'data-slot': 'select-list' })
export const SelectLabel: typeof Header = styledPart(Header, 'select-label', {}, { 'data-slot': 'select-label' })
export const SelectSeparator: typeof Separator = styledPart(Separator, 'select-separator', {}, { 'data-slot': 'select-separator' })
export const SelectValue = forwardRef(function SelectValue<T>({ children, ...props }: SelectValueProps<T>, ref: React.ForwardedRef<HTMLSpanElement>) {
  return <Value {...props} ref={ref} data-slot="select-value">
    {state => typeof children === 'function' ? children(state) : children ?? (state.selectedItems.length > 1 ? state.selectedText : state.defaultChildren)}
  </Value>
}) as typeof Value
export const SelectPopover: typeof Popover = styledPart(Popover, 'select-content', {}, { 'data-slot': 'select-content', placement: 'bottom start', offset: 4 })
export const SelectEmpty = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SelectEmpty(props, ref) {
  return <div {...props} ref={ref} data-slot="select-empty" />
})

export const SelectTrigger = forwardRef<HTMLButtonElement, Omit<ComponentPropsWithoutRef<typeof Button>, 'children'> & { children?: ReactNode; size?: 'sm' | 'default'; variant?: 'default' | 'ghost' }>(
  function SelectTrigger({ size = 'default', variant = 'default', children, ...props }, ref) {
    return <Button {...props} ref={ref} data-slot="select-trigger" data-size={size} data-variant={variant}>{children}<ChevronDown16Regular aria-hidden="true" /></Button>
  }
)
export const SelectContent = forwardRef<HTMLElement, Omit<ComponentPropsWithoutRef<typeof Popover>, 'children'> & { children?: ReactNode }>(
  function SelectContent({ children, placement = 'bottom', ...props }, ref) {
    return <SelectPopover {...props} ref={ref} placement={placement}><SelectList>{children}</SelectList></SelectPopover>
  }
)
export const SelectItem = forwardRef(function SelectItem<T>(
  { children, textValue, ...props }: ListBoxItemProps<T>, ref: React.ForwardedRef<HTMLDivElement>
) {
  return <ListBoxItem {...props} ref={ref} textValue={textValue ?? (typeof children === 'string' ? children : undefined)} data-slot="select-item">
    {state => <>{typeof children === 'function' ? children(state) : children}
      {state.isSelected && <Checkmark16Regular data-slot="select-indicator" aria-hidden="true" />}</>}
  </ListBoxItem>
}) as <T>(props: ListBoxItemProps<T> & RefAttributes<HTMLDivElement>) => ReactElement

export const SelectInput = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof SearchField>>(function SelectInput(props, ref) {
  return <SearchField autoFocus {...props} ref={ref} data-slot="select-search"><Search16Regular aria-hidden="true" /><Input data-slot="select-input" /></SearchField>
})
