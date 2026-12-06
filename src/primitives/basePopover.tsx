import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Popover as P } from '@base-ui/react/popover'
import { styledPart } from './styledPart'
export { PopoverHeader } from './popoverParts'

export const Popover = P.Root
export const PopoverTrigger = P.Trigger
export const PopoverClose = P.Close
export const PopoverTitle: typeof P.Title = styledPart(P.Title, 'popover-title', {}, { 'data-slot': 'popover-title' })
export const PopoverDescription: typeof P.Description = styledPart(P.Description, 'popover-description', {}, { 'data-slot': 'popover-description' })
type PositionProps = ComponentPropsWithoutRef<typeof P.Positioner>
export interface PopoverContentProps extends ComponentPropsWithoutRef<typeof P.Popup>, Pick<PositionProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
  positionerProps?: PositionProps
}
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent({
  align = 'center', alignOffset, side = 'bottom', sideOffset = 4, portalProps, positionerProps, ...props
}, ref) {
  return <P.Portal {...portalProps}><P.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} {...positionerProps} data-slot="popover-positioner">
    <P.Popup {...props} ref={ref} data-slot="popover-content" />
  </P.Positioner></P.Portal>
})
