import { Switch as P } from 'react-aria-components/Switch'
import { forwardRef, type AriaAttributes, type ComponentPropsWithoutRef } from 'react'
import type { SwitchProps as ForgeSwitchProps } from '../components/Switch'
import '../styles/switch.css'

type SwitchProps = ComponentPropsWithoutRef<typeof P> & {
  size?: ForgeSwitchProps['size']
  variant?: 'default' | 'card'
  'aria-invalid'?: AriaAttributes['aria-invalid']
}

export const Switch = forwardRef<HTMLLabelElement, SwitchProps>(
  function Switch({ children, size = 'default', variant = 'default', 'aria-invalid': invalid, ...props }, ref) {
    // React Aria computes the input's aria-invalid from its validation state.
    const validation = invalid === undefined ? {} : { isInvalid: Boolean(invalid && invalid !== 'false') }
    const track = <span aria-hidden="true" data-slot="switch" data-size={size}><span data-slot="switch-thumb" /></span>

    return <P {...props} {...validation} ref={ref} data-slot="switch-label" data-variant={variant}>
      {state => {
        const label = typeof children === 'function' ? children(state) : children
        return variant === 'card' ? <>{label}{track}</> : <>{track}{label}</>
      }}
    </P>
  }
)
