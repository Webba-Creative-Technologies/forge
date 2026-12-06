import { Input as AriaInput } from 'react-aria-components/Input'
import { styledPart } from './styledPart'
import '../styles/input-control.css'

export const Input: typeof AriaInput = styledPart(AriaInput, 'input-control', {})
