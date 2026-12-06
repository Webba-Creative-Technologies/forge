import { Switch as P } from '@base-ui/react/switch'
import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useNativeReset } from '../hooks/useFieldControl'
import type { SwitchProps as ForgeSwitchProps } from '../components/Switch'
import '../styles/switch.css'

export const Switch = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<typeof P.Root> & { size?: ForgeSwitchProps['size'] }>(
  function Switch({ size = 'default', checked, defaultChecked = false, onCheckedChange, inputRef, ...props }, ref) {
    const [internalChecked, setInternalChecked] = useState(defaultChecked)
    const { element, attach } = useForwardedElement<HTMLInputElement>(inputRef)
    // The engine renders a separate hidden input. Reset both its native value and the visible trigger.
    useNativeReset(element, input => {
      input.checked = checked ?? defaultChecked
      if (checked === undefined) setInternalChecked(defaultChecked)
    })

    return <P.Root {...props} ref={ref} inputRef={attach} checked={checked ?? internalChecked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details)
        if (checked === undefined && !details.isCanceled) setInternalChecked(next)
      }} data-slot="switch" data-size={size}>
      <P.Thumb data-slot="switch-thumb" />
    </P.Root>
  }
)
