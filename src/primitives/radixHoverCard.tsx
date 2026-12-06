import '../styles/hover-card.css'
import { styledPart } from './styledPart'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { HoverCard as P } from 'radix-ui'

export const HoverCard = P.Root
export const HoverCardTrigger: typeof P.Trigger = styledPart(P.Trigger, 'hover-card-trigger', {}, { 'data-slot': 'hover-card-trigger' })
export interface HoverCardContentProps extends ComponentPropsWithoutRef<typeof P.Content> {
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
}
export const HoverCardContent = forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent({
  portalProps, sideOffset = 4, ...props
}, ref) {
  return <P.Portal {...portalProps}><P.Content sideOffset={sideOffset} {...props} ref={ref} data-slot="hover-card-content" /></P.Portal>
})
