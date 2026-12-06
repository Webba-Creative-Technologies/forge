import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Popover as P } from 'radix-ui'
export { PopoverHeader, PopoverTitle, PopoverDescription } from './popoverParts'

export const Popover = P.Root
export const PopoverTrigger = P.Trigger
export const PopoverClose = P.Close
export const PopoverAnchor = P.Anchor
export interface PopoverContentProps extends ComponentPropsWithoutRef<typeof P.Content> {
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
}
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent({
  portalProps, sideOffset = 4, ...props
}, ref) {
  return <P.Portal {...portalProps}><P.Content sideOffset={sideOffset} {...props} ref={ref} data-slot="popover-content" /></P.Portal>
})
