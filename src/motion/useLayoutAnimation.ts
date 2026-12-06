import { useRef, useEffect, useLayoutEffect } from 'react'
import { DURATIONS, EASINGS } from './tokens'
import type { DurationKey, EasingKey } from './tokens'
import type { MotionTransition } from './Motion'

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type LayoutProp = boolean | 'position' | 'size'

function resolveDurationMs(value: DurationKey | number | undefined): number {
  if (value === undefined) return DURATIONS.fast
  if (typeof value === 'number') return value
  return DURATIONS[value]
}

function resolveEasingString(value: EasingKey | string | undefined): string {
  if (value === undefined) return EASINGS.standard
  if (value in EASINGS) return EASINGS[value as EasingKey]
  return value
}

export function playLayoutTransform(
  el: HTMLElement,
  inverse: string,
  duration: number,
  easing: string,
  fadeIn = false
): Animation | undefined {
  if (duration <= 0 || typeof el.animate !== 'function') return
  const { transform, transformOrigin, opacity } = getComputedStyle(el)
  try {
    return el.animate([
      {
        transform: transform === 'none' ? inverse : `${inverse} ${transform}`,
        transformOrigin: '0px 0px',
        ...(fadeIn ? { opacity: 0 } : {})
      },
      { transform, transformOrigin, ...(fadeIn ? { opacity } : {}) },
    ], { duration, easing })
  } catch {
    // The element already occupies its final layout if WAAPI rejects the timing.
  }
}

function getLayoutRect(el: HTMLElement): { left: number; top: number; width: number; height: number } {
  const { left, top, width, height } = el.getBoundingClientRect()
  for (let ancestor: HTMLElement | null = el; ancestor; ancestor = ancestor.parentElement) {
    if (getComputedStyle(ancestor).position === 'fixed') return { left, top, width, height }
  }
  const viewport = el.ownerDocument.defaultView
  return { left: left + (viewport?.scrollX ?? 0), top: top + (viewport?.scrollY ?? 0), width, height }
}

export function useLayoutAnimation(
  ref: React.RefObject<HTMLElement>,
  layout: LayoutProp | undefined,
  transition?: MotionTransition,
  reducedMotion?: boolean
) {
  const prevRect = useRef<ReturnType<typeof getLayoutRect> | null>(null)
  const playback = useRef<Animation | undefined>(undefined)

  useBrowserLayoutEffect(() => () => playback.current?.cancel(), [])

  useBrowserLayoutEffect(() => {
    const el = ref.current
    const active = playback.current
    if (!layout || reducedMotion || !el) {
      active?.cancel()
      playback.current = undefined
      prevRect.current = null
      return
    }

    const previousTarget = prevRect.current
    const projection = active?.playState === 'running' ? active.effect : null
    const oldRect = projection ? getLayoutRect(el) : previousTarget
    if (active && projection) active.effect = null

    // Measure final geometry before a native width or height transition can obscure it.
    const nativeTransition = el.style.getPropertyValue('transition-property')
    const nativePriority = el.style.getPropertyPriority('transition-property')
    el.style.setProperty('transition-property', 'none', 'important')
    const newRect = getLayoutRect(el)
    if (nativeTransition) el.style.setProperty('transition-property', nativeTransition, nativePriority)
    else el.style.removeProperty('transition-property')
    prevRect.current = newRect
    if (active && projection && previousTarget &&
        Math.abs(previousTarget.left - newRect.left) < 0.5 && Math.abs(previousTarget.top - newRect.top) < 0.5 &&
        Math.abs(previousTarget.width - newRect.width) < 0.5 && Math.abs(previousTarget.height - newRect.height) < 0.5) {
      active.effect = projection
      return
    }
    active?.cancel()
    playback.current = undefined
    if (!oldRect?.width || !oldRect.height || !newRect.width || !newRect.height) return

    const dx = oldRect.left - newRect.left
    const dy = oldRect.top - newRect.top
    const sw = oldRect.width / newRect.width
    const sh = oldRect.height / newRect.height
    const transforms: string[] = []
    if (layout !== 'size' && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)) transforms.push(`translate(${dx}px, ${dy}px)`)
    if (layout !== 'position' && (Math.abs(sw - 1) > 0.01 || Math.abs(sh - 1) > 0.01)) transforms.push(`scale(${sw}, ${sh})`)
    if (transforms.length) {
      playback.current = playLayoutTransform(el, transforms.join(' '), resolveDurationMs(transition?.duration), resolveEasingString(transition?.easing))
    }
  })
}
