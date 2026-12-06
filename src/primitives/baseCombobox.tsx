import { InputGroupInput } from '../components/InputGroup'
import { forwardRef, useRef, type ComponentPropsWithoutRef } from 'react'
import { Combobox as Primitive } from '@base-ui/react/combobox'
import { ChevronDown16Regular, Dismiss16Regular, Checkmark16Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { styledPart } from './styledPart'
import '../styles/combobox.css'

export const Combobox = Primitive.Root
export const ComboboxCollection = Primitive.Collection
export const ComboboxValue = Primitive.Value
export const ComboboxList: typeof Primitive.List = styledPart(Primitive.List, 'combobox-list', {}, { 'data-slot': 'combobox-list' })
export const ComboboxGroup: typeof Primitive.Group = styledPart(Primitive.Group, 'combobox-group', {}, { 'data-slot': 'combobox-group' })
export const ComboboxLabel: typeof Primitive.GroupLabel = styledPart(Primitive.GroupLabel, 'combobox-label', {}, { 'data-slot': 'combobox-label' })
export const ComboboxEmpty: typeof Primitive.Empty = styledPart(Primitive.Empty, 'combobox-empty', {}, { 'data-slot': 'combobox-empty' })
export const ComboboxSeparator: typeof Primitive.Separator = styledPart(Primitive.Separator, 'combobox-separator', {}, { 'data-slot': 'combobox-separator' })
export const ComboboxChips: typeof Primitive.Chips = styledPart(Primitive.Chips, 'combobox-chips', {}, { 'data-slot': 'combobox-chips' })
export const ComboboxChipsInput: typeof Primitive.Input = styledPart(Primitive.Input, 'combobox-chips-input', {}, { 'data-slot': 'combobox-chips-input' })

export const ComboboxTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Primitive.Trigger>>(
  function ComboboxTrigger({ children, ...props }, ref) {
    return <Primitive.Trigger aria-label={children ? undefined : 'Show options'} {...props} ref={ref} data-slot="combobox-trigger">
      {children}<ChevronDown16Regular aria-hidden="true" />
    </Primitive.Trigger>
  }
)
export const ComboboxClear = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Primitive.Clear>>(
  function ComboboxClear({ children = <Dismiss16Regular aria-hidden="true" />, ...props }, ref) {
    return <Primitive.Clear aria-label="Clear" {...props} ref={ref} data-slot="combobox-clear">{children}</Primitive.Clear>
  }
)
export const ComboboxInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Primitive.Input> & {
  showTrigger?: boolean; showClear?: boolean
}>(function ComboboxInput({ showTrigger = true, showClear = false, children, disabled, ...props }, ref) {
  return <Primitive.InputGroup data-slot="combobox-input-group">
    <Primitive.Input render={<InputGroupInput />} {...props} ref={ref} disabled={disabled} data-slot="combobox-input" />
    {showTrigger && <ComboboxTrigger disabled={disabled} />}
    {showClear && <ComboboxClear disabled={disabled} />}
    {children}
  </Primitive.InputGroup>
})

type Position = Pick<ComponentPropsWithoutRef<typeof Primitive.Positioner>, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'>
export const ComboboxContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Primitive.Popup> & Position>(
  function ComboboxContent({ side = 'bottom', align = 'start', sideOffset = 6, alignOffset = 0, anchor, ...props }, ref) {
    return <Primitive.Portal>
      <Primitive.Positioner side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset}
        anchor={anchor} style={{ zIndex: Z_INDEX.popover }}>
        <Primitive.Popup {...props} ref={ref} data-slot="combobox-content" />
      </Primitive.Positioner>
    </Primitive.Portal>
  }
)
export const ComboboxItem = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Primitive.Item>>(
  function ComboboxItem({ children, ...props }, ref) {
    return <Primitive.Item {...props} ref={ref} data-slot="combobox-item">
      {children}<Primitive.ItemIndicator data-slot="combobox-item-indicator"><Checkmark16Regular aria-hidden="true" /></Primitive.ItemIndicator>
    </Primitive.Item>
  }
)
export const ComboboxChipRemove = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Primitive.ChipRemove>>(
  function ComboboxChipRemove({ children = <Dismiss16Regular aria-hidden="true" />, ...props }, ref) {
    return <Primitive.ChipRemove aria-label="Remove" {...props} ref={ref} data-slot="combobox-chip-remove">{children}</Primitive.ChipRemove>
  }
)
export const ComboboxChip = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Primitive.Chip> & { showRemove?: boolean }>(
  function ComboboxChip({ showRemove = true, children, ...props }, ref) {
    return <Primitive.Chip {...props} ref={ref} data-slot="combobox-chip">{children}{showRemove &&
      <ComboboxChipRemove aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove'} />}</Primitive.Chip>
  }
)
export function useComboboxAnchor() {
  return useRef<HTMLDivElement>(null)
}
