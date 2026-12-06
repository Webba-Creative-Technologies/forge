import { createContext, forwardRef, useContext, useState, type HTMLAttributes } from 'react'
import { Subtract16Regular } from '@fluentui/react-icons'
import { OTPInput as Primitive, OTPInputContext, type OTPInputProps as PrimitiveProps } from 'input-otp'
import { useNativeReset } from '../hooks/useFieldControl'
import { useForwardedElement } from '../hooks/useForwardedElement'
import '../styles/input-otp.css'

export { REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp'
export type InputOTPProps = PrimitiveProps
const MaskSlots = createContext(false)
export const InputOTP = forwardRef<HTMLInputElement, InputOTPProps>(function InputOTP({
  value, defaultValue, onChange, containerClassName, spellCheck = false, ...props
}, ref) {
  const initial = typeof defaultValue === 'string' ? defaultValue : ''
  const [uncontrolled, setUncontrolled] = useState(initial)
  const { element, attach } = useForwardedElement(ref)
  useNativeReset(element, input => {
    if (value === undefined) setUncontrolled(initial)
    input.value = value ?? initial
  })
  const currentValue = value ?? uncontrolled
  return <MaskSlots.Provider value={props.type === 'password'}>
    <Primitive {...props} ref={attach} value={currentValue} spellCheck={spellCheck} data-slot="input-otp"
      minLength={props.minLength ?? (props.required ? props.maxLength : undefined)}
      pasteTransformer={props.readOnly ? undefined : props.pasteTransformer}
      containerClassName={['forge-input-otp', containerClassName].filter(Boolean).join(' ')}
      onChange={next => {
        // The primitive's iOS paste handler writes directly to the native input.
        if (props.readOnly || props.disabled) {
          if (element.current) element.current.value = currentValue
          return
        }
        if (value === undefined) setUncontrolled(next)
        onChange?.(next)
      }} />
  </MaskSlots.Provider>
})

export const InputOTPGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function InputOTPGroup(props, ref) {
  return <div {...props} ref={ref} data-slot="input-otp-group" />
})
export interface InputOTPSlotProps extends HTMLAttributes<HTMLDivElement> { index: number; size?: 'default' | 'lg' }
export const InputOTPSlot = forwardRef<HTMLDivElement, InputOTPSlotProps>(function InputOTPSlot({ index, size = 'default', ...props }, ref) {
  const slot = useContext(OTPInputContext)?.slots?.[index]
  const masked = useContext(MaskSlots)
  return <div aria-hidden="true" {...props} ref={ref} data-slot="input-otp-slot" data-size={size} data-active={slot?.isActive ?? false}>
    {slot?.char ? (masked ? '•' : slot.char) : slot?.placeholderChar}
    {slot?.hasFakeCaret && <span data-slot="input-otp-caret" />}
  </div>
})
export const InputOTPSeparator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function InputOTPSeparator({ children = <Subtract16Regular />, ...props }, ref) {
  return <div role="separator" {...props} ref={ref} data-slot="input-otp-separator">{children}</div>
})
