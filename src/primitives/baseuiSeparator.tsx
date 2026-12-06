import { Separator as Primitive } from '@base-ui/react/separator'
import { styledPart } from './styledPart'
import '../styles/separator.css'

export const Separator: typeof Primitive = styledPart(Primitive, 'separator', {}, { 'data-slot': 'separator', orientation: 'horizontal' })
