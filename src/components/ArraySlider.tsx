import { Children, cloneElement, forwardRef, type ReactElement, type ReactNode } from 'react'
import * as Primitive from '@radix-ui/react-slider'
import { thumbLabel, type SliderThumbLabels } from './sliderLabels'
import '../styles/slider.css'

export interface ArraySliderProps extends Primitive.SliderProps, SliderThumbLabels {}

export const ArraySlider = forwardRef<HTMLSpanElement, ArraySliderProps>(function ArraySlider({
  value, defaultValue, min = 0, thumbLabels, children, asChild, ...props
}, ref) {
  const values = value ?? defaultValue ?? [min]
  const contents = <>
    <Primitive.Track data-slot="slider-track"><Primitive.Range data-slot="slider-range" /></Primitive.Track>
    {values.map((_, index) => <Primitive.Thumb key={index} data-slot="slider-thumb"
      aria-label={thumbLabel(thumbLabels, props['aria-label'], index, values.length)} aria-labelledby={thumbLabels?.[index] ? undefined : props['aria-labelledby']}>
      <span aria-hidden="true" data-slot="slider-knob" />
    </Primitive.Thumb>)}
  </>
  const child = asChild ? Children.only(children) as ReactElement<{ children?: ReactNode }> : undefined
  return <Primitive.Root {...props} min={min} value={value} defaultValue={defaultValue} asChild={asChild} ref={ref} data-slot="slider" data-slider-multiple={values.length > 1 || undefined}>
    {child ? cloneElement(child, {}, child.props.children, contents) : <>{children}{contents}</>}
  </Primitive.Root>
})
