import { Radio as R } from '@base-ui/react/radio'
import { RadioGroup as Group } from '@base-ui/react/radio-group'
import { styledPart } from './styledPart'
import '../styles/radio-group.css'

export const RadioGroup: typeof Group = styledPart(Group, 'radio-group', {}, { 'data-slot': 'radio-group' })
export const RadioGroupItem: typeof R.Root = styledPart(R.Root, 'radio-group-item', {}, { 'data-slot': 'radio-group-item' })
