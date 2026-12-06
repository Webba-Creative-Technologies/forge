import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { Button } from './baseButton'
import type { AttachmentActionProps } from '../components/Attachment'

export const AttachmentTrigger = forwardRef<HTMLButtonElement, useRender.ComponentProps<'button'>>(function AttachmentTrigger(
  { render, type, ...props }, ref
) {
  return useRender({ defaultTagName: 'button', render, ref, props: {
    ...props, type: type ?? (render ? undefined : 'button'), 'data-forge-part': 'attachment-trigger',
  } })
})

type ActionProps = Omit<ComponentPropsWithoutRef<typeof Button>, 'variant' | 'size'> & Pick<AttachmentActionProps, 'variant' | 'size'>

export const AttachmentAction = forwardRef<HTMLButtonElement, ActionProps>(function AttachmentAction({
  variant, size = 'icon-xs', ...props
}, ref) {
  return <Button {...props} ref={ref} variant={variant ?? 'ghost'} size={size ?? 'md'}
    data-forge-part="attachment-action" />
})
