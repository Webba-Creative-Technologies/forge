import { Children, forwardRef, type ComponentPropsWithoutRef, type ComponentProps } from 'react'
import { Focusable, OverlayArrow, Tooltip as P, TooltipTrigger as Trigger } from 'react-aria-components'
import '../styles/tooltip-parts.css'

export function TooltipTrigger({ delay = 0, children, ...props }: ComponentProps<typeof Trigger>) {
  const [trigger, tooltip] = Children.toArray(children)
  return <Trigger delay={delay} {...props}><Focusable>{trigger as ComponentProps<typeof Focusable>['children']}</Focusable>{tooltip}</Trigger>
}
export interface TooltipProps extends ComponentPropsWithoutRef<typeof P> {
  motion?: 'slide' | 'none'
}
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip({ placement = 'top', offset = 10, motion = 'slide', children, ...props }, ref) {
  return <P {...props} ref={ref} placement={placement} offset={offset} data-slot="tooltip-content" data-motion={motion}>{state => <>
    {typeof children === 'function' ? children(state) : children}
    <OverlayArrow aria-hidden="true" data-slot="tooltip-aria-arrow"><span /></OverlayArrow>
  </>}</P>
})
