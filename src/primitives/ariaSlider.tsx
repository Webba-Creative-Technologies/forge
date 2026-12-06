import { forwardRef, type ForwardedRef, type ReactElement, type RefAttributes } from 'react'
import { Slider as P, SliderTrack, SliderFill, SliderThumb, type SliderProps as PrimitiveProps } from 'react-aria-components'
import { thumbLabel, type SliderThumbLabels } from '../components/sliderLabels'
import '../styles/slider.css'

export interface SliderProps<T extends number | number[] = number | number[]> extends PrimitiveProps<T>, SliderThumbLabels {
  /** Form field name applied to every thumb input. */
  name?: string
}
function Root<T extends number | number[]>({ children, name, thumbLabels, ...props }: SliderProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  return <P {...props} ref={ref} data-slot="slider">{state => <>
    {typeof children === 'function' ? children(state) : children}
    <SliderTrack data-slot="slider-track" data-aria-track="" data-slider-multiple={state.state.values.length > 1 || undefined}><SliderFill data-slot="slider-range" />
      {state.state.values.map((_, index, values) => <SliderThumb key={index} data-slot="slider-thumb" index={index} name={name}
        aria-label={thumbLabel(thumbLabels, props['aria-label'], index, values.length)}>
        <span aria-hidden="true" data-slot="slider-knob" />
        <span aria-hidden="true" data-slot="slider-value-tip">{state.state.getThumbValueLabel(index)}</span>
      </SliderThumb>)}
    </SliderTrack>
  </>}</P>
}
export const Slider = forwardRef(Root) as <T extends number | number[]>(props: SliderProps<T> & RefAttributes<HTMLDivElement>) => ReactElement
