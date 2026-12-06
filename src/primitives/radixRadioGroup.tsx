import { RadioGroup as R } from 'radix-ui'
import { styledPart } from './styledPart'
import '../styles/radio-group.css'

export const RadioGroup: typeof R.Root = styledPart(R.Root, 'radio-group', {}, { 'data-slot': 'radio-group' })
export const RadioGroupItem: typeof R.Item = styledPart(R.Item, 'radio-group-item', {}, { 'data-slot': 'radio-group-item' })
