import { forwardRef, useContext, useRef, type ComponentPropsWithoutRef, type ReactElement, type RefAttributes } from 'react'
import {
  Button, Collection, ComboBox, ComboBoxStateContext, ComboBoxValue, Input, ListBox, ListBoxItem,
  ListBoxSection, Popover, type ListBoxItemProps,
} from 'react-aria-components/ComboBox'
import { Header } from 'react-aria-components/Header'
import { Group } from 'react-aria-components/Group'
import { InputContext } from 'react-aria-components/Input'
import { useSlottedContext } from 'react-aria-components/slots'
import { Separator } from 'react-aria-components/Separator'
import { Tag, TagGroup, TagList, type TagListProps } from 'react-aria-components/TagGroup'
import { ChevronDown16Regular, Dismiss16Regular, Checkmark16Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { styledPart } from './styledPart'
import '../styles/combobox.css'

export const Combobox = ComboBox
export const ComboboxCollection = Collection
export const ComboboxValue: typeof ComboBoxValue = styledPart(ComboBoxValue, 'combobox-value', {}, { 'data-slot': 'combobox-value' })
export const ComboboxList: typeof ListBox = styledPart(ListBox, 'combobox-list', {}, { 'data-slot': 'combobox-list' })
export const ComboboxGroup: typeof ListBoxSection = styledPart(ListBoxSection, 'combobox-group', {}, { 'data-slot': 'combobox-group' })
export const ComboboxLabel: typeof Header = styledPart(Header, 'combobox-label', {}, { 'data-slot': 'combobox-label' })
export const ComboboxSeparator: typeof Separator = styledPart(Separator, 'combobox-separator', {}, { 'data-slot': 'combobox-separator' })
export const ComboboxChips: typeof Group = styledPart(Group, 'combobox-chips', {}, { 'data-slot': 'combobox-chips' })
export const ComboboxEmpty = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function ComboboxEmpty(props, ref) { return <div {...props} ref={ref} data-slot="combobox-empty" /> }
)

export const ComboboxTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Button>>(
  function ComboboxTrigger({ children, ...props }, ref) {
    return <Button {...props} ref={ref} data-slot="combobox-trigger">
      {state => <>{typeof children === 'function' ? children(state) : children}<ChevronDown16Regular aria-hidden="true" /></>}
    </Button>
  }
)
export const ComboboxClear = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Button>>(
  function ComboboxClear({ children = <Dismiss16Regular aria-hidden="true" />, onPress, isDisabled, ...props }, ref) {
    const state = useContext(ComboBoxStateContext)
    const input = useSlottedContext(InputContext)
    const locked = input?.disabled || input?.readOnly
    if (!state || (!state.inputValue && (Array.isArray(state.value) ? !state.value.length : state.value == null))) return null
    return <Button aria-label="Clear" slot={null} {...props} isDisabled={!!locked || isDisabled} ref={ref} data-slot="combobox-clear"
      onPress={event => {
        state.setValue(Array.isArray(state.value) ? [] : null)
        state.setInputValue('')
        event.target.closest('[data-slot="combobox-input-group"]')?.querySelector('input')?.focus({ preventScroll: true })
        onPress?.(event)
      }}>{children}</Button>
  }
)
export const ComboboxInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Input> & {
  showTrigger?: boolean; showClear?: boolean
}>(function ComboboxInput({ showTrigger = true, showClear = false, children, disabled, ...props }, ref) {
  return <Group data-slot="combobox-input-group">
    <Input {...props} ref={ref} disabled={disabled} data-slot="combobox-input" />
    {showTrigger && <ComboboxTrigger isDisabled={disabled} />}
    {showClear && <ComboboxClear isDisabled={disabled} />}
    {children}
  </Group>
})
type PopoverProps = ComponentPropsWithoutRef<typeof Popover>
const Popup: typeof Popover = styledPart(Popover, 'combobox-content', { zIndex: Z_INDEX.popover }, { 'data-slot': 'combobox-content' })
export const ComboboxContent = forwardRef<HTMLElement, PopoverProps & { anchor?: PopoverProps['triggerRef'] }>(
  function ComboboxContent({ anchor, placement = 'bottom', offset = 6, crossOffset = 0, ...props }, ref) {
    return <Popup {...props} {...(anchor ? { triggerRef: anchor } : {})} ref={ref} placement={placement} offset={offset} crossOffset={crossOffset} />
  }
)

export const ComboboxItem = forwardRef(function Item<T>(
  { children, textValue, ...props }: ListBoxItemProps<T>, ref: React.ForwardedRef<HTMLDivElement>
) {
  return <ListBoxItem {...props} ref={ref} textValue={textValue ?? (typeof children === 'string' ? children : undefined)} data-slot="combobox-item">
    {state => <>{typeof children === 'function' ? children(state) : children}
      {state.isSelected && <Checkmark16Regular aria-hidden="true" data-slot="combobox-item-indicator" />}</>}
  </ListBoxItem>
}) as <T>(props: ListBoxItemProps<T> & RefAttributes<HTMLDivElement>) => ReactElement

export function ComboboxChipList<T extends object>(props: Omit<TagListProps<T>, 'items'>) {
  const input = useSlottedContext(InputContext)
  const editable = !input?.disabled && !input?.readOnly
  return <ComboBoxValue<T>>{({ selectedItems, state }) =>
    <TagGroup data-slot="combobox-chip-list" aria-label="Selected values" onRemove={editable ? keys => {
      if (Array.isArray(state.value)) state.setValue(state.value.filter(key => !keys.has(key)))
    } : undefined}>
      <TagList {...props} items={selectedItems.filter((item): item is T => item !== null)} />
    </TagGroup>
  }</ComboBoxValue>
}

export const ComboboxChipRemove = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Button>>(
  function ComboboxChipRemove({ children = <Dismiss16Regular aria-hidden="true" />, ...props }, ref) {
    return <Button {...props} ref={ref} slot="remove" data-slot="combobox-chip-remove">{children}</Button>
  }
)
export const ComboboxChip = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Tag> & { showRemove?: boolean }>(
  function ComboboxChip({ showRemove = true, children, textValue, ...props }, ref) {
    return <Tag {...props} ref={ref} textValue={textValue ?? (typeof children === 'string' ? children : undefined)} data-slot="combobox-chip">
      {state => <>{typeof children === 'function' ? children(state) : children}{showRemove && <ComboboxChipRemove />}</>}
    </Tag>
  }
)
export const ComboboxChipsInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Input>>(
  function ChipsInput({ onKeyDown, ...props }, ref) {
    const state = useContext(ComboBoxStateContext)
    return <Input {...props} ref={ref} data-slot="combobox-chips-input" onKeyDown={event => {
      onKeyDown?.(event)
      if (!event.defaultPrevented && !event.nativeEvent.isComposing && !event.currentTarget.readOnly &&
        event.key === 'Backspace' && !event.currentTarget.value && Array.isArray(state?.value) && state.value.length) {
        event.preventDefault()
        state.setValue(state.value.slice(0, -1))
      }
    }} />
  }
)
export function useComboboxAnchor() {
  return useRef<HTMLDivElement>(null)
}
