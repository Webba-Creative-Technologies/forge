import { createContext, forwardRef, useContext, type ComponentPropsWithoutRef } from 'react'
import * as P from '@radix-ui/react-tooltip'
import { styledPart } from '../primitives/styledPart'
import '../styles/tooltip-parts.css'

const HasProvider = createContext(false)
export type TooltipProviderProps = ComponentPropsWithoutRef<typeof P.Provider>
export function TooltipProvider({ delayDuration = 0, ...props }: TooltipProviderProps) {
  return <HasProvider.Provider value={true}><P.Provider delayDuration={delayDuration} {...props} /></HasProvider.Provider>
}
export type ComposableTooltipProps = ComponentPropsWithoutRef<typeof P.Root>
export function ComposableTooltip(props: ComposableTooltipProps) {
  const provided = useContext(HasProvider)
  return provided ? <P.Root {...props} /> : <TooltipProvider><P.Root {...props} /></TooltipProvider>
}
export const TooltipTrigger: typeof P.Trigger = styledPart(P.Trigger, 'tooltip-trigger', {}, { 'data-slot': 'tooltip-trigger' })
export interface TooltipContentProps extends ComponentPropsWithoutRef<typeof P.Content> {
  motion?: 'slide' | 'none'
  portalProps?: ComponentPropsWithoutRef<typeof P.Portal>
}
export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent({ children, sideOffset = 4, motion = 'slide', portalProps, ...props }, ref) {
  return <P.Portal forceMount={props.forceMount} {...portalProps}><P.Content {...props} sideOffset={sideOffset} ref={ref} data-slot="tooltip-content" data-motion={motion}>
    {props.asChild ? children : <>{children}<P.Arrow aria-hidden="true" width={8} height={4} data-slot="tooltip-radix-arrow" /></>}
  </P.Content></P.Portal>
})
