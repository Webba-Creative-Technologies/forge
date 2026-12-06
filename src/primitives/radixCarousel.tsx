import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useCarouselArrow } from '../components/Carousel'
import { Button } from './radixButton'

type Props = ComponentPropsWithoutRef<typeof Button>

function createArrow(next: boolean) {
  return forwardRef<HTMLElement, Props>(function CarouselArrow({ children, style, onClick, ...props }, ref) {
    const arrow = useCarouselArrow(next)
    return <Button type="button" size="icon-sm" variant="secondary" aria-label={arrow.label} {...props} ref={ref}
      disabled={props.disabled || arrow.disabled}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) arrow.scroll() }}
      style={{ ...arrow.style, ...style }}>
      {children ?? <arrow.Icon aria-hidden="true" />}
    </Button>
  })
}

export const CarouselPrevious = createArrow(false)
export const CarouselNext = createArrow(true)
