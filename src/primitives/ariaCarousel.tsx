import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useCarouselArrow, type CarouselArrowProps } from '../components/Carousel'
import { Button } from './ariaButton'

type EngineProps = ComponentPropsWithoutRef<typeof Button>
type Props = EngineProps & Omit<CarouselArrowProps, keyof EngineProps>

function createArrow(next: boolean) {
  return forwardRef<HTMLButtonElement, Props>(function CarouselArrow({ disabled, children, style, onPress, ...props }, ref) {
    const arrow = useCarouselArrow(next)
    return <Button type="button" size="icon-sm" variant="secondary" aria-label={arrow.label} {...props} ref={ref}
      isDisabled={disabled || props.isDisabled || arrow.disabled}
      onPress={event => { onPress?.(event); arrow.scroll() }}
      style={typeof style === 'function' ? state => ({ ...arrow.style, ...style(state) }) : { ...arrow.style, ...style }}>
      {children ?? <arrow.Icon aria-hidden="true" />}
    </Button>
  })
}

export const CarouselPrevious = createArrow(false)
export const CarouselNext = createArrow(true)
