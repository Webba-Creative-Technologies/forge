import {forwardRef, type ComponentPropsWithoutRef} from 'react'
import '../styles/textarea.css'

export type TextareaControlProps = ComponentPropsWithoutRef<'textarea'>
export const TextareaControl = forwardRef<HTMLTextAreaElement,TextareaControlProps>(function TextareaControl(props,ref) {
  return <textarea {...props} ref={ref} data-forge-part="textarea-control"/>
})
