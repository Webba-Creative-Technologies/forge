import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import '../styles/toggle-primitive.css'

export type ToggleProps = ComponentPropsWithoutRef<typeof BaseToggle> & {
  variant?: 'default' | 'outline' | null
  size?: 'sm' | 'default' | 'lg' | null
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
  variant = 'default', size = 'default', ...props
}, ref) {
  return <BaseToggle {...props} ref={ref} data-forge-toggle="" data-slot="toggle" data-variant={variant} data-size={size} />
})
