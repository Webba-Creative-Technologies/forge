import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import '../styles/primitive-popover.css'

export const PopoverHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function PopoverHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="popover-header" />
})
export const PopoverTitle = forwardRef<HTMLHeadingElement, ComponentPropsWithoutRef<'h2'>>(function PopoverTitle(props, ref) {
  return <h2 {...props} ref={ref} data-slot="popover-title" />
})
export const PopoverDescription = forwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<'p'>>(function PopoverDescription(props, ref) {
  return <p {...props} ref={ref} data-slot="popover-description" />
})
