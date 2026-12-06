import { forwardRef, type ButtonHTMLAttributes, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { Slot } from 'radix-ui'
import { Button } from './radixButton'
import type { AttachmentActionProps } from '../components/Attachment'

export const AttachmentTrigger = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }>(
  function AttachmentTrigger({ asChild = false, type, ...props }, ref) {
    if (asChild) return <Slot.Root {...props} ref={ref} data-forge-part="attachment-trigger" />
    return <button {...props} type={type ?? 'button'} ref={ref} data-forge-part="attachment-trigger" />
  }
)

type ActionProps = Omit<ComponentPropsWithoutRef<typeof Button>, 'variant' | 'size' | 'children'> & { children?: ReactNode } & Pick<AttachmentActionProps, 'variant' | 'size'>

export const AttachmentAction = forwardRef<HTMLElement, ActionProps>(function AttachmentAction({
  variant, size = 'icon-xs', children, ...props
}, ref) {
  return <Button {...props} ref={ref} variant={variant ?? 'ghost'} size={size ?? 'md'}
    data-forge-part="attachment-action">{children}</Button>
})
