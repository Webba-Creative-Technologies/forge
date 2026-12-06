import { forwardRef } from 'react'
import { ScrollArea as NativeScrollArea, type ScrollAreaProps } from '../components/ScrollArea'

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({orientation = 'both', autoHide = false, ...props}, ref) {
  return <NativeScrollArea {...props} ref={ref} autoHide={autoHide} orientation={orientation} />
})
export type { ScrollAreaProps } from '../components/ScrollArea'
