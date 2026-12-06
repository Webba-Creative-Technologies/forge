import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import '../styles/input-control.css'

/** Native input used in compound fields with an external label or form library. */
export const InputControl = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(function InputControl(props, ref) {
  return <input {...props} ref={ref} data-forge-part="input-control" />
})
