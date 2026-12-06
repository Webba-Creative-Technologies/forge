import { PreviewTrigger, Popover } from 'react-aria-components'
import { styledPart } from './styledPart'
import '../styles/hover-card.css'

export const HoverCardTrigger = PreviewTrigger
export const HoverCard: typeof Popover = styledPart(Popover, 'hover-card-content', {}, {
  placement: 'bottom', offset: 4, crossOffset: 0, 'data-slot': 'hover-card-content'
})
