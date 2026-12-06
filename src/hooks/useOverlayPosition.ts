import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { useDirection, type TextDirection } from '../components/Direction'

export const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type Side = 'top' | 'bottom' | 'left' | 'right'
type Align = 'start' | 'center' | 'end' | 'left' | 'right'
const opposite: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

export function useOverlayPosition(
  open: boolean, anchor: RefObject<HTMLElement>, panel: RefObject<HTMLElement>, preferredSide: Side | 'inline-start' | 'inline-end',
  align: Align = 'center', gap = 6, alignOffset = 0, origin: 'viewport' | 'anchor' = 'viewport', followAnchorOnScroll = false
) {
  const direction = useDirection()
  const initialSide: Side = preferredSide === 'inline-start' ? 'left' : preferredSide === 'inline-end' ? 'right' : preferredSide
  const [position, setPosition] = useState({ top: 0, left: 0, side: initialSide, anchorWidth: 0, arrow: 0, availableHeight: undefined as number | undefined, ready: false, direction })

  useBrowserLayoutEffect(() => {
    const trigger = anchor.current
    const content = panel.current
    const window = trigger?.ownerDocument.defaultView
    if (!open || !trigger || !content || !window) return
    const margin = 8
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))
    let lockedPlacement: { side: Side; availableHeight?: number } | undefined
    function update() {
      if (!trigger || !content || !window) return
      const rect = trigger.getBoundingClientRect()
      const { offsetWidth: width, offsetHeight: height } = content
      const viewport = trigger.ownerDocument.documentElement
      const available = {
        top: rect.top, bottom: viewport.clientHeight - rect.bottom,
        left: rect.left, right: viewport.clientWidth - rect.right
      }
      const direction: TextDirection = window.getComputedStyle(trigger).direction === 'rtl' ? 'rtl' : 'ltr'
      const side = preferredSide === 'inline-start' ? (direction === 'rtl' ? 'right' : 'left')
        : preferredSide === 'inline-end' ? (direction === 'rtl' ? 'left' : 'right') : preferredSide
      const needed = side === 'top' || side === 'bottom' ? height : width
      const preferredPlacement = available[side] < needed + gap + margin && available[opposite[side]] > available[side]
        ? opposite[side] : side
      if (followAnchorOnScroll && !lockedPlacement) {
        const availableHeight = preferredPlacement === 'top' || preferredPlacement === 'bottom'
          ? Math.max(0, available[preferredPlacement] - gap - margin) : undefined
        lockedPlacement = { side: preferredPlacement, availableHeight }
      }
      const actual = lockedPlacement?.side ?? preferredPlacement
      const availableHeight = lockedPlacement?.availableHeight
      const vertical = actual === 'top' || actual === 'bottom'
      const leftAlign = direction === 'rtl' ? 'end' : 'start'
      const idealLeft = (vertical
        ? align === 'center' ? rect.left + (rect.width - width) / 2 : align === leftAlign || align === 'left' ? rect.left : rect.right - width
        : actual === 'left' ? rect.left - width - gap : rect.right + gap) + (vertical ? alignOffset * (direction === 'rtl' ? -1 : 1) : 0)
      const idealTop = (vertical
        ? actual === 'top' ? rect.top - height - gap : rect.bottom + gap
        : align === 'center' ? rect.top + (rect.height - height) / 2 : align === 'start' ? rect.top : rect.bottom - height) + (vertical ? 0 : alignOffset)
      // A pinned panel follows its trigger along the main axis even across a collision boundary.
      const viewportLeft = followAnchorOnScroll && !vertical ? idealLeft : clamp(idealLeft, margin, viewport.clientWidth - width - margin)
      const viewportTop = followAnchorOnScroll && vertical ? idealTop : clamp(idealTop, margin, viewport.clientHeight - height - margin)
      const arrow = vertical ? clamp(rect.left + rect.width / 2 - viewportLeft, margin, width - margin)
        : clamp(rect.top + rect.height / 2 - viewportTop, margin, height - margin)
      const left = origin === 'anchor' ? viewportLeft - rect.left : viewportLeft
      const top = origin === 'anchor' ? viewportTop - rect.top : viewportTop

      setPosition(current => current.top === top && current.left === left && current.side === actual &&
        current.arrow === arrow && current.availableHeight === availableHeight && current.anchorWidth === rect.width && current.direction === direction && current.ready
        ? current
        : { top, left, side: actual, anchorWidth: rect.width, arrow, availableHeight, ready: true, direction })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(trigger)
    observer.observe(content)
    const resize = () => { lockedPlacement = undefined; update() }
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', update, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, anchor, panel, preferredSide, align, direction, gap, alignOffset, origin, followAnchorOnScroll])

  return position
}
