import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ToggleButton } from 'react-aria-components'
import '../styles/toggle-primitive.css'

export type ToggleProps = ComponentPropsWithoutRef<typeof ToggleButton> & {
  variant?: 'default' | 'outline' | null
  size?: 'sm' | 'default' | 'lg' | null
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
  variant = 'default', size = 'default', ...props
}, ref) {
  return <ToggleButton {...props} ref={ref} data-forge-toggle="" data-slot="toggle" data-variant={variant} data-size={size} />
})
