import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Button } from './ariaButton'
import type { AttachmentActionProps } from '../components/Attachment'

export { AttachmentTrigger } from '../components/Attachment'

type ActionProps = Omit<ComponentPropsWithoutRef<typeof Button>, 'variant' | 'size'> & Pick<AttachmentActionProps, 'variant' | 'size'>

export const AttachmentAction = forwardRef<HTMLButtonElement, ActionProps>(function AttachmentAction({
  variant, size = 'icon-xs', ...props
}, ref) {
  return <Button {...props} ref={ref} variant={variant ?? 'ghost'} size={size ?? 'md'}
    data-forge-part="attachment-action" />
})
