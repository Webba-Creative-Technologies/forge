import { createElement, forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Input as BaseInput } from '@base-ui/react/input'
import { styledPart } from './styledPart'
import '../styles/input-control.css'

const InputPart = styledPart(BaseInput, 'input-control', {})
type InputProps = ComponentPropsWithoutRef<typeof BaseInput> & Pick<ComponentPropsWithoutRef<'input'>, 'color' | 'defaultChecked'>

export const Input = forwardRef<HTMLElement, InputProps>(function Input(props, ref) {
  return createElement(InputPart, { ...props, ref })
})
