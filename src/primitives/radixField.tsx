import { Label as Primitive } from 'radix-ui'
import { styledPart } from './styledPart'

export const FieldLabel: typeof Primitive.Root = styledPart(Primitive.Root, 'field-label', {}, { 'data-slot': 'field-label' })

export const Label: typeof Primitive.Root = styledPart(Primitive.Root, 'label', {}, { 'data-slot': 'label' })
