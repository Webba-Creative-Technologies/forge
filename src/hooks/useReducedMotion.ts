import { useContext } from 'react'
import { ReducedMotionContext, useSystemReducedMotion } from '../motion/reducedMotion'

/**
 * Read the nearest ForgeProvider reduced motion policy, including through React portals.
 * Follow live prefers-reduced-motion changes under auto or outside a provider.
 */
export function useReducedMotion(): boolean {
  const preference = useContext(ReducedMotionContext)
  const system = useSystemReducedMotion(preference === undefined)
  return preference ?? system ?? false
}
