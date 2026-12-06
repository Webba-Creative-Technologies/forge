import '../styles/hover-card.css'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { PreviewCard as P } from '@base-ui/react/preview-card'
import { styledPart } from './styledPart'

export const HoverCard = P.Root
export const HoverCardTrigger: typeof P.Trigger = styledPart(P.Trigger, 'hover-card-trigger', {}, { 'data-slot': 'hover-card-trigger' })
type PositionProps = ComponentPropsWithoutRef<typeof P.Positioner>
export interface HoverCardContentProps extends ComponentPropsWithoutRef<typeof P.Popup>, Pick<PositionProps, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
  positionerProps?: PositionProps
}
export const HoverCardContent = forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent({
  align = 'center', alignOffset = 0, side = 'bottom', sideOffset = 4, portalProps, positionerProps, ...props
}, ref) {
  return <P.Portal {...portalProps}><P.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} {...positionerProps} data-slot="hover-card-positioner">
    <P.Popup {...props} ref={ref} data-slot="hover-card-content" />
  </P.Positioner></P.Portal>
})
