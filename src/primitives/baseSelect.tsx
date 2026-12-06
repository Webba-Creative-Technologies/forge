import { Select as P } from '@base-ui/react/select'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ChevronDown16Regular, ChevronUp16Regular, Checkmark16Regular } from '@fluentui/react-icons'
import { styledPart } from './styledPart'
import '../styles/select.css'

export const Select = P.Root
export const SelectGroup: typeof P.Group = styledPart(P.Group, 'select-group', {}, { 'data-slot': 'select-group' })
export const SelectValue: typeof P.Value = styledPart(P.Value, 'select-value', {}, { 'data-slot': 'select-value' })
export const SelectLabel: typeof P.GroupLabel = styledPart(P.GroupLabel, 'select-label', {}, { 'data-slot': 'select-label' })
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

const SelectScrollUpButton = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.ScrollUpArrow>>(function SelectScrollUpButton(props, ref) {
  return <P.ScrollUpArrow {...props} ref={ref} data-slot="select-scroll-up"><ChevronUp16Regular aria-hidden="true" /></P.ScrollUpArrow>
})

const SelectScrollDownButton = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.ScrollDownArrow>>(function SelectScrollDownButton(props, ref) {
  return <P.ScrollDownArrow {...props} ref={ref} data-slot="select-scroll-down"><ChevronDown16Regular aria-hidden="true" /></P.ScrollDownArrow>
})

type Position = Pick<ComponentPropsWithoutRef<typeof P.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset' | 'alignItemWithTrigger'>
export const SelectContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof P.Popup> & Position>(function SelectContent({
  children, side = 'bottom', sideOffset = 4, align = 'center', alignOffset = 0, alignItemWithTrigger = true, ...props
}, ref) {
  return <P.Portal><P.Positioner {...{ side, sideOffset, align, alignOffset, alignItemWithTrigger }} data-slot="select-positioner">
    <P.Popup {...props} ref={ref} data-slot="select-content"><SelectScrollUpButton /><P.List data-slot="select-list">{children}</P.List><SelectScrollDownButton /></P.Popup>
  </P.Positioner></P.Portal>
})
