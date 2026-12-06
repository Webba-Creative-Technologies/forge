import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { RadioGroup as Group, Radio } from 'react-aria-components'
import { styledPart } from './styledPart'
import '../styles/radio-group.css'

export const RadioGroup: typeof Group = styledPart(Group, 'radio-group', {}, { 'data-slot': 'radio-group' })
export const RadioGroupItem = forwardRef<HTMLLabelElement, ComponentPropsWithoutRef<typeof Radio>>(function RadioGroupItem({ children, ...props }, ref) {
  return <Radio {...props} ref={ref} data-slot="radio-group-label">{state => <>
    <span aria-hidden="true" data-slot="radio-group-item" data-checked={state.isSelected || undefined} />
    {typeof children === 'function' ? children(state) : children}
  </>}</Radio>
})
