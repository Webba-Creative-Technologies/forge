import * as P from '@radix-ui/react-select'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ChevronDown16Regular, ChevronUp16Regular, Checkmark16Regular } from '@fluentui/react-icons'
import { styledPart } from './styledPart'
import '../styles/select.css'

export const Select = P.Root
export const SelectGroup: typeof P.Group = styledPart(P.Group, 'select-group', {}, { 'data-slot': 'select-group' })
export const SelectValue: typeof P.Value = styledPart(P.Value, 'select-value', {}, { 'data-slot': 'select-value' })
export const SelectLabel: typeof P.Label = styledPart(P.Label, 'select-label', {}, { 'data-slot': 'select-label' })
export const SelectSeparator: typeof P.Separator = styledPart(P.Separator, 'select-separator', {}, { 'data-slot': 'select-separator' })

export const SelectTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof P.Trigger> & { size?: 'default' | 'sm'; variant?: 'default' | 'ghost' }>(
  function SelectTrigger({ size = 'default', variant = 'default', children, ...props }, ref) {
    return <P.Trigger {...props} ref={ref} data-slot="select-trigger" data-size={size} data-variant={variant}>
      {children}<ChevronDown16Regular aria-hidden="true" />
    </P.Trigger>
  }
)

export const SelectItem = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.Item>>(function SelectItem({ children, ...props }, ref) {
  return <P.Item {...props} ref={ref} data-slot="select-item"><P.ItemText>{children}</P.ItemText>
    <P.ItemIndicator data-slot="select-indicator"><Checkmark16Regular aria-hidden="true" /></P.ItemIndicator>
  </P.Item>
})

const SelectScrollUpButton = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.ScrollUpButton>>(function SelectScrollUpButton(props, ref) {
  return <P.ScrollUpButton {...props} ref={ref} data-slot="select-scroll-up"><ChevronUp16Regular aria-hidden="true" /></P.ScrollUpButton>
})

const SelectScrollDownButton = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.ScrollDownButton>>(function SelectScrollDownButton(props, ref) {
  return <P.ScrollDownButton {...props} ref={ref} data-slot="select-scroll-down"><ChevronDown16Regular aria-hidden="true" /></P.ScrollDownButton>
})

export const SelectContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.Content> & {
  /** Element that hosts the listbox portal, for example the panel of a surrounding popover. */
  container?: ComponentPropsWithoutRef<typeof P.Portal>['container']
}>(function SelectContent({
  children, container, position = 'item-aligned', align = 'center', sideOffset = 4, ...props
}, ref) {
  return <P.Portal container={container}><P.Content {...props} ref={ref} position={position} align={align} sideOffset={sideOffset} data-slot="select-content">
    <SelectScrollUpButton /><P.Viewport data-slot="select-list">{children}</P.Viewport><SelectScrollDownButton />
  </P.Content></P.Portal>
})
