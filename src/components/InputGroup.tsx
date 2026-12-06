import { forwardRef } from 'react'
import { InputControl } from './InputControl'
import { Button, type ButtonProps } from './Button'
import '../styles/input-group.css'

// INPUT GROUP
export type InputGroupProps = React.HTMLAttributes<HTMLDivElement>
export const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(function InputGroup(props, ref) {
  return <div ref={ref} role="group" data-forge-part="input-group" {...props} />
})

export type InputGroupAlign = 'inline-start' | 'inline-end' | 'block-start' | 'block-end'
export interface InputGroupAddonProps extends React.HTMLAttributes<HTMLDivElement> { align?: InputGroupAlign | null }

export const InputGroupAddon = forwardRef<HTMLDivElement, InputGroupAddonProps>(function InputGroupAddon({
  align = 'inline-start', onClick, ...props
}, ref) {
  return <div role="group" ref={ref} data-forge-part="input-group-addon" data-align={align} {...props} onClick={event => {
    onClick?.(event)
    const interactive = (event.target as Element).closest(
      'button, a[href], label, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"], [tabindex]',
    )
    if (event.defaultPrevented || (interactive && event.currentTarget.contains(interactive))) return
    const group = event.currentTarget.closest('[data-forge-part="input-group"]')
    const control = group?.querySelector<HTMLElement>('[data-input-group-control]')
      ?? group?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, [contenteditable="true"]')
    if (control && !control.matches(':disabled, [aria-disabled="true"]')) control.focus()
  }} />
})

export const InputGroupText = forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(function InputGroupText(props, ref) {
  return <span ref={ref} data-forge-part="input-group-text" {...props} />
})
export const InputGroupInput = forwardRef<HTMLInputElement, React.ComponentPropsWithoutRef<'input'>>(function InputGroupInput(props, ref) {
  return <InputControl ref={ref} data-input-group-control="" {...props} />
})
export const InputGroupTextarea = forwardRef<HTMLTextAreaElement, React.ComponentPropsWithoutRef<'textarea'>>(function InputGroupTextarea(props, ref) {
  return <textarea ref={ref} data-input-group-control="" {...props} />
})
export type InputGroupButtonSize = 'xs' | 'sm' | 'icon-xs' | 'icon-sm'
export interface InputGroupButtonProps extends Omit<ButtonProps, 'size'> { size?: InputGroupButtonSize | null }
export const InputGroupButton = forwardRef<HTMLButtonElement, InputGroupButtonProps>(function InputGroupButton({
  size = 'xs', variant = 'ghost', type = 'button', ...props
}, ref) {
  return <Button ref={ref} size={size ?? 'md'} data-size={size} type={type} variant={variant} {...props} />
})
