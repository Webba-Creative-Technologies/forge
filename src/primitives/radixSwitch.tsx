import { Switch as P, Slot } from 'radix-ui'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import type { SwitchProps as ForgeSwitchProps } from '../components/Switch'
import '../styles/switch.css'

export const Switch = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof P.Root> & { size?: ForgeSwitchProps['size'] }>(
  function Switch({ size = 'default', asChild, children, ...props }, ref) {
    return <P.Root {...props} ref={ref} asChild={asChild} data-slot="switch" data-size={size}>
      {asChild && <Slot.Slottable>{children}</Slot.Slottable>}
      <P.Thumb data-slot="switch-thumb" />
    </P.Root>
  }
)
