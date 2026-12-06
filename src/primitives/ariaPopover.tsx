import { Dialog, DialogTrigger, Heading, Popover as AriaPopover } from 'react-aria-components'
import { styledPart } from './styledPart'
export { PopoverHeader, PopoverDescription } from './popoverParts'

export const PopoverTrigger = DialogTrigger
export const Popover: typeof AriaPopover = styledPart(AriaPopover, 'popover-content', {}, { placement: 'bottom', offset: 4, 'data-slot': 'popover-content' })
export const PopoverDialog = Dialog
export const PopoverTitle: typeof Heading = styledPart(Heading, 'popover-title', {}, { slot: 'title', 'data-slot': 'popover-title' })
