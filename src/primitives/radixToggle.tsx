import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Toggle as RadixToggle } from 'radix-ui'
import '../styles/toggle-primitive.css'

export type ToggleProps = ComponentPropsWithoutRef<typeof RadixToggle.Root> & {
  variant?: 'default' | 'outline' | null
  size?: 'sm' | 'default' | 'lg' | null
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
  variant = 'default', size = 'default', ...props
}, ref) {
  return <RadixToggle.Root {...props} ref={ref} data-forge-toggle="" data-slot="toggle" data-variant={variant} data-size={size} />
})
