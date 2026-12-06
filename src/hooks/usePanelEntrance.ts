import { useCallback, useEffect, useLayoutEffect, useState, type ForwardedRef } from 'react'
import { useForwardedElement } from './useForwardedElement'
import { useReducedMotion } from './useReducedMotion'

export type PanelEntrance = 'none' | 'slide' | 'expressive'

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function animateEntrance(panel: HTMLElement, entrance: PanelEntrance) {
  const animations: Animation[] = []
  const animate = (target: HTMLElement, frames: Keyframe[], duration = 1050) => {
    animations.push(target.animate(frames, { duration, easing: 'linear' }))
  }
  const media = panel.querySelector<HTMLElement>('[data-entrance-media], [data-slot="alert-dialog-media"], [data-dialog-entrance-icon]')
  const title = panel.hasAttribute('data-destructive') && panel.querySelector<HTMLElement>('[data-slot="alert-dialog-title"]')
  const anchor = media || title
  if (entrance === 'slide' || !anchor) {
    animate(panel, [{ translate: '0 32px', opacity: 0, easing: 'ease-out' }, { translate: '0 0', opacity: 1 }], 180)
  } else {
    const surface = panel.getBoundingClientRect()
    const box = anchor.getBoundingClientRect()
    // The warning is drawn by the title's ::before. Its center is the pivot,
    // even for a wrapped heading or a dialog with right-to-left text.
    const glyph = media ? null : getComputedStyle(anchor, '::before')
    const originX = glyph
      ? (getComputedStyle(anchor).direction === 'rtl' ? box.width - parseFloat(glyph.width) / 2 : parseFloat(glyph.width) / 2)
      : box.width / 2
    const originY = glyph ? parseFloat(glyph.top) : box.height / 2
    const dx = surface.left + surface.width / 2 - box.left - originX
    const dy = surface.top + surface.height / 2 - box.top - originY
    const origin = originX + 'px ' + originY + 'px'
    const scale = media ? 1.65 : 2.5
    const position = (y: number) => `translate(${dx}px, ${y}px) scale(${scale})`
    const rise = 44
    const arrived = .20
    const reveal = .62
    const titleInk = media ? {} : { color: 'transparent' }
    animate(anchor, [
      { transformOrigin: origin, transform: position(dy + rise), opacity: 0, easing: 'ease-out', ...titleInk },
      { offset: arrived, transformOrigin: origin, transform: position(dy), opacity: 1, ...titleInk },
      { offset: reveal, transformOrigin: origin, transform: position(dy), opacity: 1, easing: 'cubic-bezier(.2,.7,.25,1)', ...titleInk },
      { transformOrigin: origin, transform: 'none', opacity: 1 }
    ])
    const radius = Math.ceil(Math.hypot(surface.width, surface.height) / 2)
    const clear = { backgroundColor: 'transparent', boxShadow: 'none', borderColor: 'transparent' }
    const settled = getComputedStyle(panel)
    animate(panel, [
      { ...clear, clipPath: `circle(48px at 50% calc(50% + ${rise}px))`, easing: 'ease-out' },
      { offset: arrived, ...clear, clipPath: 'circle(48px at center)' },
      { offset: reveal, ...clear, clipPath: 'circle(48px at center)', easing: 'ease-out' },
      { backgroundColor: settled.backgroundColor, boxShadow: settled.boxShadow, borderColor: settled.borderColor,
        clipPath: 'circle(' + radius + 'px at center)' }
    ])
    // Reveal siblings without hiding the live media, duplicating its DOM or moving keyboard focus.
    for (let part = anchor; part !== panel && part.parentElement; part = part.parentElement) {
      const parent = part.parentElement
      if (parent !== panel && /(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflow)) {
        animate(parent, [{ overflow: 'visible' }, { overflow: 'visible' }])
      }
      for (const sibling of parent.children) {
        if (sibling !== part && sibling instanceof HTMLElement) {
          animate(sibling, [{ opacity: 0 }, { opacity: 0, offset: reveal }, { opacity: 1 }])
        }
      }
    }
  }
  // React Aria can wait for these finished promises while closing the modal.
  // Finishing the finite entrance effects releases that wait and restores the settled styles.
  return () => animations.forEach(animation => animation.finish())
}

/** Attach to the painted surface, including when a primitive keeps its closed dialog mounted. */
export function usePanelEntrance<T extends HTMLElement = HTMLElement>(entrance: PanelEntrance = 'slide', ref: ForwardedRef<T> = null) {
  const [panel, setPanel] = useState<T | null>(null)
  const { attach } = useForwardedElement(ref)
  const attachPanel = useCallback((node: T | null) => {
    attach(node)
    setPanel(node)
  }, [attach])
  const reduced = useReducedMotion()
  useClientLayoutEffect(() => {
    if (!panel || reduced || entrance === 'none' || !panel.animate) return
    let open = false
    let finish: (() => void) | undefined
    const sync = () => {
      const visible = !panel.matches('[hidden], [data-closed], [data-state="closed"], [data-exiting]') && !!panel.getClientRects().length
      if (visible === open) return
      open = visible
      finish?.()
      finish = open ? animateEntrance(panel, entrance) : undefined
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(panel, { attributes: true, attributeFilter: ['hidden', 'data-state', 'data-closed', 'data-exiting'] })
    return () => { observer.disconnect(); finish?.() }
  }, [panel, entrance, reduced])
  return attachPanel
}
