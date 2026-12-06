import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { dampedLerp } from '../spring'

// USE CURSOR POSITION
// Tracks the pointer inside (or around) a referenced element and exposes
// x/y (absolute inside the rect), relX/relY (-1 to 1 centred on the
// element), a distance to the element's centre, and a boolean `inside`.
//
// Exponential smoothing is applied via `dampedLerp` so the resulting
// values feel smooth even on low-frequency pointer events. Passing
// `damping: 1` disables smoothing (instant response).

export interface CursorPosition {
  /** Absolute X relative to the element's bounding rect, in px. */
  x: number
  /** Absolute Y relative to the element's bounding rect, in px. */
  y: number
  /** Normalized X, from -1 to 1 inside the element, with 0 at the centre. */
  relX: number
  /** Normalized Y, from -1 to 1 inside the element, with 0 at the centre. */
  relY: number
  /** Euclidean distance to the element's centre, in px. */
  distance: number
  /** True when the pointer is within the element's bounding rect. */
  inside: boolean
}

export interface UseCursorPositionOptions {
  /**
   * Damping factor [0, 1]. Lower values smooth more (slow response).
   * Defaults to 0.12. Choose 1 for the exact pointer sample or 0 to track only inside state.
   */
  damping?: number
  /**
   * Track pointer movement anywhere in the window, including normalized
   * positions outside [-1, 1]. Defaults to false.
   */
  trackOutside?: boolean
}

const REST: CursorPosition = {
  x: 0,
  y: 0,
  relX: 0,
  relY: 0,
  distance: 99999,
  inside: false
}

function samePosition(a: CursorPosition, b: CursorPosition): boolean {
  return a.inside === b.inside && a.x === b.x && a.y === b.y &&
    a.relX === b.relX && a.relY === b.relY && a.distance === b.distance
}

function approach(current: number, target: number, damping: number, tolerance: number): number {
  const next = dampedLerp(current, target, damping)
  return Math.abs(next - target) <= tolerance ? target : next
}

/**
 * Tracks the pointer relative to an element with exponential smoothing that
 * settles after input stops. Reduced motion returns the neutral position.
 *
 * @example
 *   const ref = useRef<HTMLDivElement>(null)
 *   const cursor = useCursorPosition(ref)
 *   const style = { transform: `translate(${cursor.relX * 10}px, ${cursor.relY * 10}px)` }
 */
export function useCursorPosition(
  ref: RefObject<HTMLElement>,
  options: UseCursorPositionOptions = {}
): CursorPosition {
  const { damping = 0.12, trackOutside = false } = options
  const reduced = useReducedMotion()

  const [position, setPosition] = useState<CursorPosition>(REST)
  const targetRef = useRef<CursorPosition>(REST)
  const currentRef = useRef<CursorPosition>(REST)

  useEffect(() => {
    if (reduced) {
      targetRef.current = REST
      currentRef.current = REST
      setPosition(REST)
      return
    }
    const el = ref.current
    if (!el) return
    const factor = Number.isFinite(damping) ? Math.min(1, Math.max(0, damping)) : 0.12
    let frame: number | null = null

    const computeTarget = (clientX: number, clientY: number): CursorPosition => {
      const rect = el.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top
      const halfW = rect.width / 2
      const halfH = rect.height / 2
      const relX = halfW ? (x - halfW) / halfW : 0
      const relY = halfH ? (y - halfH) / halfH : 0
      const dx = x - halfW
      const dy = y - halfH
      const distance = Math.sqrt(dx * dx + dy * dy)
      const inside =
        x >= 0 && x <= rect.width && y >= 0 && y <= rect.height
      return { x, y, relX, relY, distance, inside }
    }

    const tick = () => {
      frame = null
      const current = currentRef.current
      const target = targetRef.current
      let next = target
      if (factor === 0) {
        next = { ...current, inside: target.inside }
      } else if (factor < 1) {
        next = {
          x: approach(current.x, target.x, factor, 0.1),
          y: approach(current.y, target.y, factor, 0.1),
          relX: approach(current.relX, target.relX, factor, 0.001),
          relY: approach(current.relY, target.relY, factor, 0.001),
          distance: approach(current.distance, target.distance, factor, 0.1),
          inside: target.inside
        }
      }
      if (samePosition(current, next)) return
      currentRef.current = next
      setPosition(next)
      if (factor > 0) schedule()
    }

    const schedule = () => {
      const current = currentRef.current
      const target = targetRef.current
      const changed = factor === 0 ? current.inside !== target.inside : !samePosition(current, target)
      if (frame === null && changed) frame = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const target = computeTarget(e.clientX, e.clientY)
      targetRef.current = trackOutside || target.inside ? target : REST
      schedule()
    }

    const onLeave = () => {
      targetRef.current = REST
      schedule()
    }

    const scope: Window | HTMLElement = trackOutside ? window : el
    scope.addEventListener('pointermove', onMove as EventListener, { passive: true })
    if (!trackOutside) el.addEventListener('pointerleave', onLeave)
    schedule()

    return () => {
      scope.removeEventListener('pointermove', onMove as EventListener)
      if (!trackOutside) el.removeEventListener('pointerleave', onLeave)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [ref, damping, trackOutside, reduced])

  return reduced ? REST : position
}

/**
 * Derived helper: given a cursor position relative to an element, returns
 * magnetic translate offsets that pull an inner element toward the pointer
 * within a given radius.
 *
 * @example
 *   const cursor = useCursorPosition(ref)
 *   const { translateX, translateY } = useMagneticAttraction(cursor, 120, 0.3)
 */
export function useMagneticAttraction(
  cursor: CursorPosition,
  radius = 120,
  strength = 0.3
): { translateX: number; translateY: number } {
  if (cursor.distance > radius * 1.2 || cursor.distance === Infinity) {
    return { translateX: 0, translateY: 0 }
  }
  // Smooth cubic falloff: stronger near center, gentle fade at edges
  const t = Math.min(cursor.distance / radius, 1)
  const falloff = 1 - t * t
  return {
    translateX: cursor.relX * radius * strength * falloff,
    translateY: cursor.relY * radius * strength * falloff
  }
}

/**
 * Derived helper: computes 3D tilt angles from a cursor position.
 *
 * @example
 *   const cursor = useCursorPosition(ref)
 *   const { rotateX, rotateY } = useTilt(cursor, 12)
 *   style={{ transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)` }}
 */
export function useTilt(
  cursor: CursorPosition,
  intensity = 10
): { rotateX: number; rotateY: number } {
  if (!cursor.inside) return { rotateX: 0, rotateY: 0 }
  return {
    rotateX: -cursor.relY * intensity,
    rotateY: cursor.relX * intensity
  }
}
