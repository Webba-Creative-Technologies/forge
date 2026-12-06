import React, { createContext, useContext, isValidElement, forwardRef, useCallback, useRef, useEffect, useId, ReactNode } from 'react'
import { Button } from './Button'
import { createPortal } from 'react-dom'
import { Z_INDEX } from '../constants'
import { useModalPortal } from '../hooks/useModalLayer'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { overlayControlSelector, useOverlayTrigger } from '../hooks/useOverlayTrigger'
import { useDialogSurface, type DialogSurfaceProps } from '../hooks/useOverlayOpen'
import { useForwardedElement } from '../hooks/useForwardedElement'

// POPOVER
export type PopoverSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'

interface PopoverSettings extends DialogSurfaceProps {
  position?: PopoverSide
  align?: 'start' | 'center' | 'end'
  closeOnClickOutside?: boolean
  closeOnEscape?: boolean
  /** Dismiss on document scroll. Disable to keep the panel anchored while the page moves. */
  closeOnScroll?: boolean
  width?: number | 'trigger' | 'auto'
  arrow?: boolean
  ariaLabel?: string
}

export type PopoverProps = PopoverSettings & (
  | { trigger: ReactNode; content: ReactNode; children?: never }
  | { children: ReactNode; trigger?: never; content?: never }
)

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: PopoverSide
  align?: PopoverSettings['align']
  sideOffset?: number
  alignOffset?: number
  /** Keep the chosen side attached while scrolling. Dismiss once the trigger is fully clipped. */
  followAnchorOnScroll?: boolean
  width?: PopoverSettings['width']
  container?: HTMLElement | null
}

function focusableIn(element: HTMLElement) {
  return Array.from(element.querySelectorAll<HTMLElement>(overlayControlSelector)).filter(control =>
    control.tabIndex >= 0 && !control.matches(':disabled') && !control.closest('[inert]') &&
    control.getClientRects().length > 0 && element.ownerDocument.defaultView?.getComputedStyle(control).visibility === 'visible'
  )
}

function panelName(element: HTMLElement) {
  if (element.dataset.labelledBy) return element.dataset.labelledBy
  if (element.hasAttribute('aria-label')) return ''
  const title = element.querySelector<HTMLElement>('[data-slot="popover-title"]')
  if (!title) return undefined
  title.id ||= element.id + '-title'
  return title.id
}

function usePopoverState({
  position = 'bottom',
  align,
  closeOnClickOutside = true,
  closeOnEscape = true,
  closeOnScroll = true,
  width,
  arrow,
  ariaLabel,
  ...surface
}: PopoverSettings, ref: React.ForwardedRef<HTMLDivElement>) {
  const { open, setOpen, initialFocusRef, panel } = useDialogSurface(surface)

  const triggerRef = useRef<HTMLDivElement | null>(null)
  const { element: contentRef, attach: attachContent } = useForwardedElement(ref)
  const generatedId = useId()
  const contentId = panel.id ?? generatedId
  const label = panel['aria-label'] ?? ariaLabel
  const labelledBy = panel['aria-labelledby']
  const controlRef = useOverlayTrigger(triggerRef, contentRef, contentId, 'dialog', open, !label && !labelledBy, labelledBy, panelName)
  const focusOnOpen = useRef(false)
  const restoreAndClose = useCallback(() => {
    controlRef.current?.focus({ preventScroll: true })
    setOpen(false)
  }, [setOpen])
  const inModal = useModalPortal(open, contentRef, () => { if (closeOnEscape) restoreAndClose() })
  // Close on outside click
  useEffect(() => {
    if (!open || !closeOnClickOutside) return
    const handleClick = (e: MouseEvent) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
        contentRef.current && !contentRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open, closeOnClickOutside, setOpen])

  // Close on Escape
  useEffect(() => {
    if (!open || !closeOnEscape || inModal) return
    const handleEscape = (e: KeyboardEvent) => {
      const target = e.target as Node | null
      if (e.key === 'Escape' && !e.defaultPrevented && !contentRef.current?.closest('[inert]') &&
        (target === document.body || triggerRef.current?.contains(target) || contentRef.current?.contains(target))) {
        e.preventDefault()
        restoreAndClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open, closeOnEscape, inModal, restoreAndClose])

  // Only close on document/window scroll, not inner container scroll
  useEffect(() => {
    if (!open || !closeOnScroll) return
    const handleScroll = (e: Event) => {
      const target = e.target
      if (target === document || target === document.documentElement || target === document.body) {
        if (contentRef.current?.contains(document.activeElement)) restoreAndClose()
        else setOpen(false)
      }
    }
    window.addEventListener('scroll', handleScroll, true)
    return () => window.removeEventListener('scroll', handleScroll, true)
  }, [open, closeOnScroll, restoreAndClose, setOpen])

  function toggle(viaKeyboard: boolean) {
    focusOnOpen.current = !open && viaKeyboard
    setOpen(!open)
  }

  return { open, setOpen, initialFocusRef, panel, triggerRef, contentRef, attachContent, contentId, label,
    controlRef, focusOnOpen, restoreAndClose, inModal, position, align, width, arrow, toggle }
}
const Context = createContext<ReturnType<typeof usePopoverState> | null>(null)
function usePopover() {
  const state = useContext(Context)
  if (!state) throw new Error('Render Popover parts inside Popover.')
  return state
}

const PopoverRoot = forwardRef<HTMLDivElement, PopoverProps>(function Popover({ trigger, content, children, ...props }, ref) {
  const state = usePopoverState({ closeOnScroll: trigger !== undefined, ...props }, ref)
  return <Context.Provider value={state}>{trigger === undefined ? children : <>
    <PopoverTrigger>{trigger}</PopoverTrigger><PopoverContent width={props.width ?? 'auto'} align={props.align ?? 'start'} sideOffset={6}>{content}</PopoverContent>
  </>}</Context.Provider>
})

export const PopoverTrigger = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function PopoverTrigger({ children, onClick, onKeyDown, style, ...props }, ref) {
  const { triggerRef, toggle, controlRef, open, inModal, contentRef } = usePopover()
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((element: HTMLDivElement | null) => { triggerRef.current = element; attach(element) }, [attach, triggerRef])
  return (
      <div
        {...props} data-slot="popover-trigger" ref={handle}
        onClick={event => {
          onClick?.(event)
          if (!event.defaultPrevented) toggle(event.detail === 0)
        }}
        onKeyDown={event => {
          onKeyDown?.(event)
          const control = controlRef.current
          if (event.defaultPrevented || event.target !== control) return
          if (open && event.key === 'Tab' && !event.shiftKey && !inModal && contentRef.current) {
            event.preventDefault()
            const first = focusableIn(contentRef.current)[0] ?? contentRef.current
            first.focus()
          } else if (control && !control.matches('button, input, summary') &&
            (event.key === ' ' || (event.key === 'Enter' && !control.matches('a[href]')))) {
            event.preventDefault()
            toggle(true)
          }
        }}
        style={{ display: 'inline-flex', cursor: 'pointer', ...style }}
      >
        {isValidElement(children) || Array.isArray(children) ? children : <Button type="button" variant="secondary">{children}</Button>}
      </div>

  )
})

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent({
  children, side, align, sideOffset = 4, alignOffset = 0, followAnchorOnScroll = false, width, container, dir, style, onKeyDown, ...props
}, ref) {
  const { open, setOpen, panel, triggerRef, contentRef, attachContent, contentId, label, controlRef,
    focusOnOpen, initialFocusRef, restoreAndClose, inModal, position, align: rootAlign, width: rootWidth, arrow } = usePopover()
  const { attach } = useForwardedElement(ref)
  const handle = useCallback((element: HTMLDivElement | null) => { attachContent(element); attach(element) }, [attachContent, attach])
  const placement = useOverlayPosition(open, triggerRef, contentRef, side ?? position, align ?? rootAlign ?? 'center', sideOffset, alignOffset, 'viewport', followAnchorOnScroll)
  useEffect(() => {
    const trigger = triggerRef.current
    if (!open || !trigger || !followAnchorOnScroll) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (contentRef.current?.contains(trigger.ownerDocument.activeElement)) restoreAndClose()
        else setOpen(false)
      }
    })
    observer.observe(trigger)
    return () => observer.disconnect()
  }, [open, followAnchorOnScroll, triggerRef, contentRef, restoreAndClose, setOpen])
  width ??= rootWidth ?? 288
  useBrowserLayoutEffect(() => {
    const panel = contentRef.current
    if (!open || !panel || panel.hasAttribute('aria-describedby')) return
    const description = panel.querySelector<HTMLElement>('[data-slot="popover-description"]')
    if (!description) return
    description.id ||= panel.id + '-description'
    panel.setAttribute('aria-describedby', description.id)
    return () => panel.removeAttribute('aria-describedby')
  }, [open, contentRef])
  useBrowserLayoutEffect(() => {
    const panel = contentRef.current
    if (!open || !panel || !placement.ready || !focusOnOpen.current) return
    const window = panel.ownerDocument.defaultView
    const frame = window?.requestAnimationFrame(() => {
      focusOnOpen.current = false
      const explicit = initialFocusRef?.current
      const first = explicit && panel.contains(explicit) ? explicit : focusableIn(panel)[0] ?? panel
      first.focus({ preventScroll: true })
    })
    return () => { if (frame !== undefined) window?.cancelAnimationFrame(frame) }
  }, [open, placement.ready, initialFocusRef])

  if (!open || typeof document === 'undefined') return null
  return createPortal(
        <div
          {...panel}
          {...props}
          ref={handle}
          data-slot="popover-content" data-side={placement.side}
          id={props.id ?? contentId}
          data-labelled-by={props['aria-labelledby'] ?? panel['aria-labelledby']}
          role="dialog"
          dir={dir ?? placement.direction}
          tabIndex={-1}
          aria-label={props['aria-label'] ?? label}
          onKeyDown={event => {
            onKeyDown?.(event)
            if (inModal || event.key !== 'Tab' || event.defaultPrevented) return
            const stops = focusableIn(event.currentTarget)
            if (event.shiftKey && (event.target === stops[0] || event.target === event.currentTarget)) {
              event.preventDefault()
              restoreAndClose()
            } else if (!event.shiftKey && (event.target === stops[stops.length - 1] || event.target === event.currentTarget)) {
              const panel = event.currentTarget
              const sequence = focusableIn(panel.ownerDocument.body).filter(control => !panel.contains(control))
                .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity))
              const index = controlRef.current ? sequence.indexOf(controlRef.current) : -1
              const next = index >= 0 ? sequence[index + 1] : undefined
              if (next) {
                event.preventDefault()
                next.focus()
                setOpen(false)
              } else restoreAndClose()
            }
          }}
          style={{
            position: 'fixed',
            ...(placement.availableHeight !== undefined && { '--forge-popover-available-height': placement.availableHeight + 'px' }),
            top: placement.top,
            left: placement.left,
            opacity: placement.ready ? undefined : 0,
            pointerEvents: placement.ready ? undefined : 'none',
            zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.popover})`,
            width: width === 'trigger' ? placement.anchorWidth || undefined : width === 'auto' ? 'max-content' : width,
            overflow: arrow ? 'visible' : undefined,
            maxWidth: 'calc(100vw - 16px)',
            boxSizing: 'border-box',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'min(var(--radius-md), 12px)',
            boxShadow: 'var(--shadow-popover)',
            padding: '0.75rem',
            animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)',
            ...panel.style, ...style
          }}
        >
          {children}
          {arrow && (() => {
            const base: React.CSSProperties = {
              position: 'absolute',
              width: 8,
              height: 8,
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              transform: 'rotate(45deg)'
            }
            const arrowPos: Record<string, React.CSSProperties> = {
              top: { ...base, bottom: -5, left: placement.arrow, marginLeft: -4, borderTop: 'none', borderLeft: 'none' },
              bottom: { ...base, top: -5, left: placement.arrow, marginLeft: -4, borderBottom: 'none', borderRight: 'none' },
              left: { ...base, right: -5, top: placement.arrow, marginTop: -4, borderLeft: 'none', borderBottom: 'none' },
              right: { ...base, left: -5, top: placement.arrow, marginTop: -4, borderRight: 'none', borderTop: 'none' }
            }
            return <div aria-hidden="true" style={arrowPos[placement.side]} />
          })()}
        </div>,
        container ?? document.body
  )
})

// HOVER CARD (Popover on hover)
export const Popover = PopoverRoot

export { HoverCard } from './HoverCard'
export type { HoverCardProps } from './HoverCard'
