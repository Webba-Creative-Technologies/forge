import { createContext, forwardRef, isValidElement, useCallback, useContext, useId, type HTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useHoverOverlay } from '../hooks/useHoverOverlay'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useModalPortal } from '../hooks/useModalLayer'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { overlayControlSelector } from '../hooks/useOverlayTrigger'
import type { OverlayOpenProps } from '../hooks/useOverlayOpen'
import { Button } from './Button'
import '../styles/hover-card.css'

type HoverSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'
export interface HoverCardContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  side?: HoverSide
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  alignOffset?: number
  container?: HTMLElement | null
}
interface HoverCardSettings extends OverlayOpenProps {
  openDelay?: number
  closeDelay?: number
  disabled?: boolean
  id?: string
  style?: HTMLAttributes<HTMLDivElement>['style']
  className?: string
}
export type HoverCardProps = HoverCardSettings & (
  { trigger: ReactNode; content: ReactNode; position?: HoverSide; delay?: number; children?: never } |
  { children: ReactNode; trigger?: never; content?: never; position?: HoverSide; delay?: number }
)
const Hover = createContext<(ReturnType<typeof useHoverOverlay<HTMLSpanElement>> & { id: string; styles: Pick<HoverCardSettings, 'className' | 'style'> }) | null>(null)

function useHoverCard() {
  const value = useContext(Hover)
  if (!value) throw new Error('Render HoverCard parts inside HoverCard.')
  return value
}

export const HoverCard = forwardRef<HTMLDivElement, HoverCardProps>(function HoverCard({
  trigger, content, children, position = 'bottom', delay, openDelay, closeDelay = 180, disabled = false, id, className, style, ...visibility
}, ref) {
  const defaultId = useId()
  const overlay = useHoverOverlay<HTMLSpanElement>(openDelay ?? delay ?? 300, disabled, ref, { ...visibility, closeDelay, ignoreTouchFocus: true, dismissOnOutsidePress: true })
  return <Hover.Provider value={{ ...overlay, id: id ?? defaultId, styles: { className, style } }}>
    {children ?? <><HoverCardTrigger>{trigger}</HoverCardTrigger><HoverCardContent side={position} data-compact="">{content}</HoverCardContent></>}
  </Hover.Provider>
})

function hoverEvents<T extends HTMLElement>(props: HTMLAttributes<T>, bind: ReturnType<typeof useHoverOverlay<HTMLSpanElement>>['bind']): HTMLAttributes<T> {
  return {
    onPointerDownCapture: event => { props.onPointerDownCapture?.(event); if (!event.defaultPrevented) bind.onPointerDownCapture(event) },
    onPointerEnter: event => { props.onPointerEnter?.(event); if (!event.defaultPrevented) bind.onPointerEnter(event) },
    onPointerLeave: event => { props.onPointerLeave?.(event); if (!event.defaultPrevented) bind.onPointerLeave(event) },
    onFocus: event => { props.onFocus?.(event); if (!event.defaultPrevented) bind.onFocus(event) },
    onBlur: event => { props.onBlur?.(event); if (!event.defaultPrevented) bind.onBlur(event) },
  }
}

export const HoverCardTrigger = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function HoverCardTrigger({ children, ...props }, ref) {
  const { triggerRef, visible, id, bind } = useHoverCard()
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((node: HTMLSpanElement | null) => {
    triggerRef.current = node
    attach(node)
  }, [triggerRef, attach])
  useBrowserLayoutEffect(() => {
    const target = triggerRef.current?.querySelector<HTMLElement>(overlayControlSelector) ?? triggerRef.current
    if (!target) return
    const fallbackTab = target === triggerRef.current && !target.hasAttribute('tabindex')
    if (fallbackTab) target.tabIndex = 0
    let addedDescription = false
    if (visible) {
      const described = target.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
      if (!described.includes(id)) {
        target.setAttribute('aria-describedby', [...described, id].join(' '))
        addedDescription = true
      }
    }
    return () => {
      if (fallbackTab) target.removeAttribute('tabindex')
      if (addedDescription) {
        const rest = (target.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(part => part && part !== id)
        if (rest.length) target.setAttribute('aria-describedby', rest.join(' '))
        else target.removeAttribute('aria-describedby')
      }
    }
  }, [id, visible, children, triggerRef])
  return <span {...props} {...hoverEvents(props, bind)} ref={handle} data-slot="hover-card-trigger">
    {isValidElement(children) || Array.isArray(children) ? children : <Button type="button" variant="link">{children}</Button>}
  </span>
})

export const HoverCardContent = forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent({
  children, side = 'bottom', align = 'center', sideOffset = 6, alignOffset = 0, container, style, dir, className, ...props
}, ref) {
  const { visible, id, triggerRef, panelRef, attachPanel, bind, styles, dismiss } = useHoverCard()
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((element: HTMLDivElement | null) => { attach(element); attachPanel(element) }, [attach, attachPanel])
  const place = useOverlayPosition(visible, triggerRef, panelRef, side, align, sideOffset, alignOffset)
  useModalPortal(visible, panelRef, dismiss)
  const owner = triggerRef.current?.ownerDocument ?? (typeof document === 'undefined' ? null : document)
  if (!visible || !owner) return null
  return createPortal(<div {...props} {...hoverEvents(props, bind)} ref={handle} id={id} data-slot="hover-card-content" data-side={place.side}
    className={[styles.className, className].filter(Boolean).join(' ') || undefined} dir={dir ?? place.direction}
    style={{ ...styles.style, ...style, position: 'fixed', top: place.top, left: place.left, visibility: place.ready ? undefined : 'hidden' }}>
    {children}
  </div>, container ?? owner.body)
})
