import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import * as Primitive from '@radix-ui/react-toggle-group'
import { useOptionalDirection } from './Direction'
import { useToolbarGroup } from './toolbarContext'
import '../styles/toggle-primitive.css'

export interface ToggleGroupAppearance {
  variant?: 'default' | 'outline' | null
  size?: 'sm' | 'default' | 'lg' | null
  /** Gap in 4px units. Zero joins adjacent item borders.
   * @default 2
   */
  spacing?: number
}

export type CompoundToggleGroupProps = ComponentPropsWithoutRef<typeof Primitive.Root> & ToggleGroupAppearance
export const CompoundToggleGroup = forwardRef<HTMLDivElement, CompoundToggleGroupProps>(function CompoundToggleGroup({
  variant = 'default', size = 'default', spacing = 2, orientation, rovingFocus, dir, style, ...props
}, ref) {
  const inheritedDirection = useOptionalDirection()
  const toolbar = useToolbarGroup(ref)
  const axis = orientation ?? toolbar.toolbarOrientation ?? 'horizontal'
  const inheritToolbarDirection = toolbar.toolbarOrientation && !dir && !inheritedDirection
  return <Primitive.Root {...(toolbar.toolbarOrientation && props.type === 'multiple' ? { role: 'group' } : {})}
    {...props} ref={toolbar.ref} dir={dir ?? inheritedDirection} orientation={axis} data-orientation={axis}
    rovingFocus={toolbar.toolbarOrientation ? false : rovingFocus} data-toolbar-managed={toolbar.toolbarOrientation ? true : undefined} data-forge-toggle-group="" data-size={size}
    data-variant={variant} data-joined={spacing <= 0} style={{ gap: Math.max(0, spacing) * 4, direction: inheritToolbarDirection ? 'inherit' : undefined, ...style }} />
})

export type ToggleGroupItemProps = ComponentPropsWithoutRef<typeof Primitive.Item> & Omit<ToggleGroupAppearance, 'spacing'>
export const CompoundToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(function CompoundToggleGroupItem({
  size, variant, ...props
}, ref) {
  return <Primitive.Item {...props} ref={ref} data-forge-toggle="" data-slot="toggle-group-item" data-size={size} data-variant={variant} />
})
