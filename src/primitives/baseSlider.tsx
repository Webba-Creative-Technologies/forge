import { forwardRef, type ForwardedRef, type ReactElement, type RefAttributes } from 'react'
import { Slider as P } from '@base-ui/react/slider'
import { thumbLabel, type SliderThumbLabels } from '../components/sliderLabels'
import '../styles/slider.css'

export interface SliderProps<T extends number | readonly number[] = number | readonly number[]> extends P.Root.Props<T>, SliderThumbLabels {}
function Root<T extends number | readonly number[]>({ value, defaultValue, min = 0, children, thumbLabels, ...props }: SliderProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  const values = value ?? defaultValue ?? min
  const count = typeof values === 'number' ? 1 : values.length
  return <P.Root {...props} value={value} defaultValue={defaultValue} min={min} thumbAlignment={props.thumbAlignment ?? 'edge'} ref={ref} data-slot="slider" data-slider-multiple={count > 1 || undefined}>
    {children}
    <P.Control data-slot="slider-control"><P.Track data-slot="slider-track"><P.Indicator data-slot="slider-range" /></P.Track>
      {Array.from({ length: count }, (_, index) => <P.Thumb key={index} index={index} data-slot="slider-thumb"
        aria-label={thumbLabel(thumbLabels, props['aria-label'], index, count)} aria-labelledby={thumbLabels?.[index] ? undefined : props['aria-labelledby']}>
        <span aria-hidden="true" data-slot="slider-knob" />
        <P.Value render={<span />} aria-hidden="true" data-slot="slider-value-tip">{formatted => formatted[index]}</P.Value>
      </P.Thumb>)}
    </P.Control>
  </P.Root>
}
export const Slider = forwardRef(Root) as <T extends number | readonly number[]>(props: SliderProps<T> & RefAttributes<HTMLDivElement>) => ReactElement
