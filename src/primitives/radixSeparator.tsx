import { Separator as Primitive } from 'radix-ui'
import { styledPart } from './styledPart'
import '../styles/separator.css'

export const Separator: typeof Primitive.Root = styledPart(Primitive.Root, 'separator', {}, { 'data-slot': 'separator', orientation: 'horizontal', decorative: true })
