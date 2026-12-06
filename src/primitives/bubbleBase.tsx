import { forwardRef } from 'react'
import { useRender } from '@base-ui/react/use-render'

export type BubbleContentProps = useRender.ComponentProps<'div'>
export const BubbleContent = forwardRef<HTMLDivElement, BubbleContentProps>(function BubbleContent({ render, ...props }, ref) {
  return useRender({ defaultTagName: 'div', render, ref, props: { ...props, 'data-forge-part': 'bubble-content' } })
})
