import { forwardRef } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { Separator } from '@base-ui/react/separator'

export const ButtonGroupText = forwardRef<HTMLDivElement, useRender.ComponentProps<'div'>>(function ButtonGroupText({ render, ...props }, ref) {
  return useRender({ defaultTagName: 'div', render, ref, props: { ...props, 'data-forge-part': 'button-group-text' } })
})
export const ButtonGroupSeparator = forwardRef<HTMLDivElement, Separator.Props>(function ButtonGroupSeparator({ orientation = 'vertical', ...props }, ref) {
  return <Separator {...props} orientation={orientation} ref={ref} data-forge-part="button-group-separator" />
})
