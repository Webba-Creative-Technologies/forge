import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Button } from './ariaButton'
import type { InputGroupButtonSize } from '../components/InputGroup'
import { Input } from './ariaInput'
import { Group } from 'react-aria-components/Group'
import { TextArea } from 'react-aria-components/TextField'
import { styledPart } from './styledPart'
export const InputGroup: typeof Group = styledPart(Group, 'input-group', {})
export const InputGroupTextarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<typeof TextArea>>(function InputGroupTextarea(props, ref) {
  return <TextArea ref={ref} data-input-group-control="" {...props} />
})
export { InputGroupAddon, InputGroupText } from '../components/InputGroup'
export const InputGroupInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Input>>(function InputGroupInput(props, ref) {
  return <Input ref={ref} data-input-group-control="" {...props} />
})
type ButtonProps = Omit<ComponentPropsWithoutRef<typeof Button>, 'size'> & { size?: InputGroupButtonSize | null }
export const InputGroupButton = forwardRef<HTMLButtonElement, ButtonProps>(function InputGroupButton({
  size = 'xs', variant = 'ghost', type = 'button', ...props
}, ref) {
  return <Button ref={ref} type={type} size={size ?? 'md'} data-size={size} variant={variant} {...props} />
})
