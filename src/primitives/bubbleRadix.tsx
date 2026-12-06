import { forwardRef, type HTMLAttributes } from 'react'
import { Slot } from 'radix-ui'

export interface BubbleContentProps extends HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}
export const BubbleContent = forwardRef<HTMLDivElement, BubbleContentProps>(function BubbleContent({ asChild = false, ...props }, ref) {
  const Content = asChild ? Slot.Root : 'div'
  return <Content {...props} ref={ref} data-forge-part="bubble-content" />
})
