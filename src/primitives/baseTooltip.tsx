import { createContext, forwardRef, useContext, useId, useState } from 'react'
import { styledPart } from './styledPart'
import { useDirection } from '@base-ui/react/direction-provider'
import { Tooltip as P } from '@base-ui/react/tooltip'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import '../styles/tooltip-parts.css'

export function TooltipProvider({ delay = 0, ...props }: P.Provider.Props) {
  return <P.Provider delay={delay} {...props} />
}
const TriggerContext = createContext<{ element?: Element; triggerId?: string | null; groupId?: string; open: boolean }>({ open: false })

export function Tooltip<Payload>({ onOpenChange, triggerId, defaultTriggerId, open, defaultOpen, ...props }: P.Root.Props<Payload>) {
  const groupId = useId()
  const [element, setElement] = useState<Element>()
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false)
  return <TriggerContext.Provider value={{ element, triggerId: triggerId ?? element?.id ?? defaultTriggerId, groupId, open: open ?? uncontrolledOpen }}>
    <P.Root {...props} open={open} defaultOpen={defaultOpen} triggerId={triggerId} defaultTriggerId={defaultTriggerId} onOpenChange={(next, details) => {
      onOpenChange?.(next, details)
      if (!details.isCanceled) {
        setUncontrolledOpen(next)
        if (next) setElement(details.trigger)
      }
    }} />
  </TriggerContext.Provider>
}

function useTriggerGroup() {
  return { 'data-forge-tooltip-group': useContext(TriggerContext).groupId }
}
export const TooltipTrigger: typeof P.Trigger = styledPart(P.Trigger, 'tooltip-trigger', {}, { 'data-slot': 'tooltip-trigger' }, useTriggerGroup)

function DescriptionLink({ id }: { id: string }) {
  const trigger = useContext(TriggerContext)
  useBrowserLayoutEffect(() => {
    if (!trigger.open) return
    const element = (trigger.triggerId && document.getElementById(trigger.triggerId)) || trigger.element ||
      document.querySelector(`[data-forge-tooltip-group="${CSS.escape(trigger.groupId ?? '')}"][data-popup-open]`)
    if (!element) return
    const getIds = () => (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
    if (getIds().includes(id)) return
    element.setAttribute('aria-describedby', [...getIds(), id].join(' '))
    return () => {
      const remaining = getIds().filter(token => token !== id)
      if (remaining.length) element.setAttribute('aria-describedby', remaining.join(' '))
      else element.removeAttribute('aria-describedby')
    }
  }, [trigger.open, trigger.element, trigger.triggerId, trigger.groupId, id])
  return null
}
export interface TooltipContentProps extends P.Popup.Props, Pick<P.Positioner.Props, 'side' | 'sideOffset' | 'align' | 'alignOffset'> {
  motion?: 'slide' | 'none'
  portalProps?: P.Portal.Props
  positionerProps?: P.Positioner.Props
}
export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent({
  side = 'top', sideOffset = 8, align = 'center', alignOffset = 0, motion = 'slide', children, portalProps, positionerProps, ...props
}, ref) {
  const direction = useDirection()
  const generatedId = useId()
  const id = props.id ?? generatedId
  return <P.Portal {...portalProps}><P.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset}
    {...positionerProps} data-slot="tooltip-positioner">
    <P.Popup role="tooltip" {...props} id={id} ref={ref} data-slot="tooltip-content" data-position-dir={direction} data-motion={motion}><DescriptionLink id={id} />{children}<P.Arrow aria-hidden="true" data-slot="tooltip-base-arrow" /></P.Popup>
  </P.Positioner></P.Portal>
})
