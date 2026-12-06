import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ToggleGroup as Group } from '@base-ui/react/toggle-group'
import { Toggle as Item } from '@base-ui/react/toggle'
import type { ToggleGroupAppearance } from '../components/CompoundToggleGroup'
import '../styles/toggle-primitive.css'

export type ToggleGroupProps = ComponentPropsWithoutRef<typeof Group> & ToggleGroupAppearance
export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup({
  size = 'default', variant = 'default', spacing = 2, style, ...props
}, ref) {
  const gap = Math.max(0, spacing) * 4
  return <Group {...props} ref={ref} data-forge-toggle-group="" data-size={size}
    data-variant={variant} data-joined={spacing <= 0}
    style={typeof style === 'function' ? state => ({ gap, ...style(state) }) : { gap, ...style }} />
})

export type ToggleGroupItemProps = ComponentPropsWithoutRef<typeof Item> & Omit<ToggleGroupAppearance, 'spacing'>
export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(function ToggleGroupItem({
  size, variant, ...props
}, ref) {
  return <Item {...props} ref={ref} data-forge-toggle="" data-slot="toggle-group-item" data-size={size} data-variant={variant} />
})
