import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useParallaxMeasurement } from './hooks/useScroll'
import { useReducedMotion } from '../hooks/useReducedMotion'

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// PARALLAX
// Translates its children based on scroll position. Positive speed moves
// the content opposite to the scroll (classic parallax feel), negative
// speed moves with the scroll (overshoot).
//
// Respects useReducedMotion; falls back to the natural position.

export interface ParallaxProps {
  children: ReactNode
  /**
   * Multiplier for the element's vertical distance from viewport centre. Negative values reverse the effect.
   * @default 0.3
   */
  speed?: number
  /**
   * Axis that receives the translation as the page scrolls vertically.
   * @default 'y'
   */
  axis?: 'x' | 'y'
  as?: ElementType
  style?: CSSProperties
  className?: string
}

/**
 * Scroll-linked parallax wrapper.
 *
 * @example
 *   <Parallax speed={0.4}>
 *     <img src={hero} />
 *   </Parallax>
 */
export function Parallax({
  children,
  speed = 0.3,
  axis = 'y',
  as: Tag = 'div',
  style,
  className
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const appliedY = useRef(0)
  const reduced = useReducedMotion()
  const offset = useParallaxMeasurement(ref, speed, appliedY)
  const ownsTransform = !style || !Object.prototype.hasOwnProperty.call(style, 'transform')
  useBrowserLayoutEffect(() => {
    appliedY.current = !reduced && ownsTransform && axis === 'y' ? offset : 0
  }, [axis, offset, ownsTransform, reduced])

  const transform = reduced
    ? 'none'
    : axis === 'y'
      ? `translate3d(0, ${offset}px, 0)`
      : `translate3d(${offset}px, 0, 0)`

  const mergedStyle: CSSProperties = {
    transform,
    willChange: 'transform',
    ...style
  }

  const Component = Tag as ElementType
  return (
    <Component ref={ref} className={className} style={mergedStyle}>
      {children}
    </Component>
  )
}
