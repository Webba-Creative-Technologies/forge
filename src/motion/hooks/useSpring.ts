import { useEffect, useRef } from 'react'
import { spring, type SpringHandle } from '../spring'
import type { SpringConfig, SpringKey } from '../tokens'
import { SPRINGS } from '../tokens'
import { MotionValue } from './useMotionValue'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// USE SPRING
// Animate a numeric target with the Forge spring solver and expose the
// result as a MotionValue. Under the hood this is `spring()` from
// `motion/spring.ts` driven by the React `target` prop. Whenever `target`
// changes the underlying handle is redirected via `setTarget`, so there
// is no GC pressure from creating new solvers per frame.

export interface UseSpringOptions extends Partial<SpringConfig> {
  /** Named spring defaults. Explicit stiffness, damping, mass and precision take precedence. */
  preset?: SpringKey
}

/**
 * Returns a stable MotionValue that follows a numeric React target. Target
 * changes preserve the active spring velocity. Reduced motion applies the
 * target immediately. The default spring uses the stiff preset.
 *
 * @example
 *   const y = useSpring(scrollY, { preset: 'gentle' })
 *   // then: el.style.transform = `translateY(${y.get()}px)`
 *
 * @example
 *   const x = useSpring(hovered ? 10 : 0, { stiffness: 300, damping: 20 })
 */
export function useSpring(
  target: number,
  options: UseSpringOptions = {}
): MotionValue<number> {
  const valueRef = useRef<MotionValue<number> | null>(null)
  const handleRef = useRef<SpringHandle | null>(null)
  const reduced = useReducedMotion()

  if (valueRef.current === null) {
    valueRef.current = new MotionValue<number>(Number.isFinite(target) ? target : 0)
  }

  useEffect(() => {
    if (reduced) return
    const current = valueRef.current!
    const preset = options.preset ? SPRINGS[options.preset] : undefined
    const origin = current.get()
    const handle = spring(origin, origin, {
      stiffness: options.stiffness ?? preset?.stiffness ?? SPRINGS.stiff.stiffness,
      damping: options.damping ?? preset?.damping ?? SPRINGS.stiff.damping,
      mass: options.mass ?? preset?.mass ?? SPRINGS.stiff.mass,
      precision: options.precision,
      onUpdate: (v) => current.set(v)
    })
    handleRef.current = handle
    return () => {
      handle.stop()
      handleRef.current = null
    }
  }, [reduced, options.stiffness, options.damping, options.mass, options.preset, options.precision])

  useEffect(() => {
    if (!Number.isFinite(target)) return
    if (reduced) valueRef.current!.set(target)
    else handleRef.current?.setTarget(target)
  }, [reduced, target, options.stiffness, options.damping, options.mass, options.preset, options.precision])

  return valueRef.current
}
