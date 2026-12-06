import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { ScrollArea as Parts } from '@base-ui/react/scroll-area'
import { DirectionProvider } from '@base-ui/react/direction-provider'
import '../styles/scroll-area.css'
import { scrollAreaChildren } from './scrollAreaChildren'

export const ScrollAreaRoot = Parts.Root
export const ScrollAreaViewport = Parts.Viewport
export const ScrollAreaThumb = Parts.Thumb
export const ScrollAreaCorner = Parts.Corner
export type ScrollBarProps = ComponentPropsWithoutRef<typeof Parts.Scrollbar>
export const ScrollBar = forwardRef<HTMLDivElement, ScrollBarProps>(function ScrollBar({orientation = 'vertical', children, ...props}, ref) {
  return <Parts.Scrollbar ref={ref} data-forge-part="scroll-area-bar" data-orientation={orientation} orientation={orientation} {...props}>
    {children ?? <Parts.Thumb data-forge-part="scroll-area-thumb" />}
  </Parts.Scrollbar>
})

export type ScrollAreaProps = ComponentPropsWithoutRef<typeof Parts.Root> & {
  viewportProps?: ComponentPropsWithoutRef<typeof Parts.Viewport>
}
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({children, viewportProps, ...props}, ref) {
  const {content, bars, vertical} = scrollAreaChildren(children, ScrollBar)
  const area = <Parts.Root ref={ref} data-forge-part="scroll-area" {...props}>
    <Parts.Viewport data-forge-part="scroll-area-viewport" tabIndex={0} role="region" aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} aria-describedby={props['aria-describedby']} {...viewportProps}>
      {content}
    </Parts.Viewport>
    {bars}
    {!vertical && <ScrollBar />}
    <Parts.Corner />
  </Parts.Root>
  return props.dir === 'rtl' || props.dir === 'ltr' ? <DirectionProvider direction={props.dir}>{area}</DirectionProvider> : area
})
