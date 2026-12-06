import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Button } from './radixButton'
import type { InputGroupButtonSize } from '../components/InputGroup'
import { InputControl as Input } from '../components/InputControl'
export { InputGroup, InputGroupTextarea } from '../components/InputGroup'
export { InputGroupAddon, InputGroupText } from '../components/InputGroup'
export const InputGroupInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Input>>(function InputGroupInput(props, ref) {
  return <Input ref={ref} data-input-group-control="" {...props} />
})
type ButtonProps = Omit<ComponentPropsWithoutRef<typeof Button>, 'size'> & { size?: InputGroupButtonSize | null }
export const InputGroupButton = forwardRef<HTMLElement, ButtonProps>(function InputGroupButton({
  size = 'xs', variant = 'ghost', type = 'button', ...props
}, ref) {
  return <Button ref={ref} type={type} size={size ?? 'md'} data-size={size} variant={variant} {...props} />
})
