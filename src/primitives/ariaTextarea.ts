import {TextArea} from 'react-aria-components/TextField'
import {styledPart} from './styledPart'
import '../styles/textarea.css'
export const Textarea: typeof TextArea = styledPart(TextArea,'textarea-control',{})
