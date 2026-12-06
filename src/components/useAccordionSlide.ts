import { useCallback, useRef, type ForwardedRef } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useReducedMotion } from '../hooks/useReducedMotion'

const rootSelector = '[data-accordion-root], [data-forge-part="accordion"]'

/** Observe the disclosure after its engine commits the trigger state and mounts the panel. */
export function useAccordionSlide(ref: ForwardedRef<HTMLDivElement>, animated = true) {
  const { attach } = useForwardedElement(ref)
  const reduced = useReducedMotion()
  const dispose = useRef<(() => void) | undefined>(undefined)

  return useCallback((root: HTMLDivElement | null) => {
    dispose.current?.()
    dispose.current = undefined
    attach(root)
    if (!root || !animated || reduced) return
    const running = new Map<Element, Animation>()
    const frames = new Map<Element, number>()
    const win = root.ownerDocument.defaultView
    if (!win) return

    const stop = (trigger: Element) => {
      running.get(trigger)?.cancel()
      running.delete(trigger)
      const frame = frames.get(trigger)
      if (frame !== undefined) win.cancelAnimationFrame(frame)
      frames.delete(trigger)
    }

    const open = (trigger: Element, retry = true) => {
      frames.delete(trigger)
      if (!trigger.isConnected || trigger.getAttribute('aria-expanded') !== 'true') return
      const panel = trigger.ownerDocument.getElementById(trigger.getAttribute('aria-controls') ?? '')
      if (!panel || panel.hidden || !panel.getClientRects().length) {
        if (retry) frames.set(trigger, win.requestAnimationFrame(() => open(trigger, false)))
        return
      }
      if (!panel.animate) return
      const style = win.getComputedStyle(panel)
      const animation = panel.animate([
        { height: '0px', paddingBlockStart: '0px', paddingBlockEnd: '0px', overflow: 'clip' },
        { height: style.height, paddingBlockStart: style.paddingBlockStart, paddingBlockEnd: style.paddingBlockEnd, overflow: 'clip' },
      ], { duration: 180, easing: 'ease-out' })
      running.set(trigger, animation)
      animation.onfinish = () => { if (running.get(trigger) === animation) running.delete(trigger) }
    }

    const observer = new MutationObserver(changes => {
      for (const { target, oldValue } of changes) {
        const trigger = target as Element
        if (trigger.closest(rootSelector) !== root || !trigger.matches('[data-accordion-trigger], [data-forge-part="accordion-trigger"]')) continue
        stop(trigger)
        if (oldValue === 'false') open(trigger)
      }
    })
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'], attributeOldValue: true })
    dispose.current = () => {
      observer.disconnect()
      frames.forEach(frame => win.cancelAnimationFrame(frame))
      running.forEach(animation => animation.cancel())
    }
  }, [animated, reduced, attach])
}
