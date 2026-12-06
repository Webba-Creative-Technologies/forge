import { forwardRef, type ComponentPropsWithoutRef, type HTMLAttributes } from 'react'
import { Slot, Separator } from 'radix-ui'

export const ButtonGroupText = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { asChild?: boolean }>(function ButtonGroupText({ asChild, ...props }, ref) {
  const Part = asChild ? Slot.Root : 'div'
  return <Part {...props} ref={ref} data-forge-part="button-group-text" />
})
export const ButtonGroupSeparator = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Separator.Root>>(function ButtonGroupSeparator({ orientation = 'vertical', ...props }, ref) {
  return <Separator.Root {...props} orientation={orientation} ref={ref} data-forge-part="button-group-separator" />
})
