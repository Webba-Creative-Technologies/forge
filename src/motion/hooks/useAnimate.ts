import { useRef, useCallback, useEffect, type RefObject } from 'react'
import { DURATIONS, EASINGS } from '../tokens'
import type { DurationKey, EasingKey } from '../tokens'
import type { MotionProperties } from '../Motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// TYPES

export interface AnimateOptions {
  /** Duration token or milliseconds. Defaults to fast (150 ms). */
  duration?: DurationKey | number
  /** Easing token or CSS easing string. Defaults to standard. */
  easing?: EasingKey | string
  /** Delay in milliseconds. Defaults to zero. */
  delay?: number
}

export interface AnimationControls {
  /** Pause currently running animations. */
  pause: () => void
  /** Resume paused animations without replaying completed steps. */
  resume: () => void
  /** Cancel playback and discard this run's animation effects. */
  cancel: () => void
  /** Resolves after playback and rejects with AbortError on active cancellation. */
  finished: Promise<void>
}

type AnimateTarget = string | Element | Element[] | RefObject<Element | null>

type SequenceItem = [
  target: string | Element | RefObject<Element | null>,
  props: MotionProperties,
  options?: AnimateOptions,
]

interface AnimateFunction {
  (
    target: AnimateTarget,
    props: MotionProperties,
    options?: AnimateOptions,
  ): AnimationControls
  (sequence: SequenceItem[]): AnimationControls
}

// HELPERS

function resolveDurationMs(value: DurationKey | number | undefined): number {
  if (value === undefined) return DURATIONS.fast
  if (typeof value === 'number') return value
  return DURATIONS[value]
}

function resolveEasingStr(value: EasingKey | string | undefined): string {
  if (value === undefined) return EASINGS.standard
  if (value in EASINGS) return EASINGS[value as EasingKey]
  return value
}

/**
 * Build a Web Animations API keyframe array from MotionProperties.
 *
 * Transform-related props (x, y, scale, scaleX, scaleY, rotate) are
 * collapsed into a single `transform` string per keyframe. Direct CSS
 * props (opacity, backgroundColor, etc.) are set as-is.
 */
function buildKeyframes(props: MotionProperties): Keyframe[] {
  const transformKeys = ['x', 'y', 'scale', 'scaleX', 'scaleY', 'rotate'] as const
  const directKeys = [
    'opacity',
    'backgroundColor',
    'color',
    'borderColor',
    'borderRadius',
    'filter',
    'boxShadow',
  ] as const

  // Figure out the maximum number of keyframe steps
  let steps = 1
  for (const k of [...transformKeys, ...directKeys]) {
    const v = props[k as keyof MotionProperties]
    if (Array.isArray(v) && v.length > steps) steps = v.length
  }

  // An empty start keyframe lets WAAPI interpolate from the underlying style.
  const needsImplicitStart = steps === 1
  const totalSteps = needsImplicitStart ? 2 : steps

  const keyframes: Keyframe[] = []
  for (let i = 0; i < totalSteps; i++) {
    if (needsImplicitStart && i === 0) {
      keyframes.push({})
      continue
    }
    const valueIndex = needsImplicitStart ? 0 : i
    const kf: Keyframe = {}

    // Build transform string for this step
    const pick = (key: keyof MotionProperties, fallback?: number) => {
      const v = props[key]
      if (v === undefined) return fallback
      if (Array.isArray(v)) return v[Math.min(valueIndex, v.length - 1)] as number
      return v as number
    }

    const tx = pick('x', 0) as number
    const ty = pick('y', 0) as number
    const rot = pick('rotate', 0) as number
    const sc = props.scale !== undefined ? pick('scale') : undefined
    const sxRaw = pick('scaleX')
    const syRaw = pick('scaleY')
    const sx = sc ?? sxRaw ?? 1
    const sy = sc ?? syRaw ?? 1

    const hasTransform =
      props.x !== undefined ||
      props.y !== undefined ||
      props.scale !== undefined ||
      props.scaleX !== undefined ||
      props.scaleY !== undefined ||
      props.rotate !== undefined

    if (hasTransform) {
      kf.transform = `translate(${tx}px, ${ty}px) scale(${sx}, ${sy}) rotate(${rot}deg)`
    }

    // Direct CSS properties
    for (const dk of directKeys) {
      const v = props[dk as keyof MotionProperties]
      if (v === undefined) continue
      const resolved = Array.isArray(v)
        ? v[Math.min(valueIndex, v.length - 1)]
        : v
      ;(kf as Record<string, unknown>)[dk] = dk === 'borderRadius' && typeof resolved === 'number'
        ? `${resolved}px`
        : resolved
    }

    keyframes.push(kf)
  }

  return keyframes
}

function resolveElements(
  target: AnimateTarget,
  scope: HTMLElement | null,
): Element[] {
  if (typeof target === 'string') {
    if (!scope) return []
    return Array.from(scope.querySelectorAll(target))
  }
  if (target instanceof Element) return [target]
  if (Array.isArray(target)) return target
  // RefObject
  if (
    target !== null &&
    typeof target === 'object' &&
    'current' in target
  ) {
    return target.current ? [target.current] : []
  }
  return []
}

function noop() {}

function pauseRunning(animations: Animation[]) {
  animations.forEach(animation => {
    if (animation.playState === 'running') animation.pause()
  })
}

function resumePaused(animations: Animation[]) {
  animations.forEach(animation => {
    if (animation.playState === 'paused') animation.play()
  })
}

function createControls(animations: Animation[]): AnimationControls {
  const finished = animations.length > 0
    ? Promise.all(animations.map((a) => a.finished)).then(noop)
    : Promise.resolve()
  void finished.catch(noop)

  return {
    pause: () => pauseRunning(animations),
    resume: () => resumePaused(animations),
    cancel: () => animations.forEach((a) => a.cancel()),
    finished,
  }
}

// HOOK

/**
 * Start a scoped manual animation or an ordered animation sequence. Use the
 * returned controls to pause animation playback, resume it, or cancel it.
 * String targets search the scope. Explicit elements and refs are used as supplied.
 * Tuple steps run sequentially, with each step animating its matched elements together.
 */
export function useAnimate<T extends HTMLElement = HTMLElement>(): [RefObject<T | null>, AnimateFunction] {
  const scope = useRef<T | null>(null)
  const reduced = useReducedMotion()
  const policy = useRef(reduced)
  const owned = useRef(new Set<Animation>())
  const activeSequences = useRef(new Set<() => void>())

  useEffect(() => {
    policy.current = reduced
    if (reduced) {
      owned.current.forEach(animation => {
        if (animation.playState !== 'idle' && animation.playState !== 'finished') animation.finish()
      })
    }
  }, [reduced])

  useEffect(() => {
    const animations = owned.current
    const sequences = activeSequences.current
    return () => {
      sequences.forEach(cancel => cancel())
      sequences.clear()
      animations.forEach(animation => animation.cancel())
      animations.clear()
    }
  }, [])

  const start = useCallback((elements: Element[], props: MotionProperties, options?: AnimateOptions) => {
    const keyframes = buildKeyframes(props)
    return elements.map(element => {
      const animation = element.animate(keyframes, {
        duration: policy.current ? 0 : resolveDurationMs(options?.duration),
        easing: resolveEasingStr(options?.easing),
        delay: policy.current ? 0 : options?.delay ?? 0,
        fill: 'forwards',
      })
      const animations = owned.current
      animations.add(animation)
      const remove = () => { animations.delete(animation) }
      animation.addEventListener('cancel', remove, { once: true })
      animation.addEventListener('remove', remove, { once: true })
      void animation.finished.catch(remove)
      if (policy.current) animation.finish()
      return animation
    })
  }, [])

  const animate = useCallback(
    (
      targetOrSequence: AnimateTarget | SequenceItem[],
      props?: MotionProperties,
      options?: AnimateOptions,
    ): AnimationControls => {
      // Sequence overload: array of tuples
      if (
        Array.isArray(targetOrSequence) &&
        targetOrSequence.length > 0 &&
        Array.isArray(targetOrSequence[0])
      ) {
        const sequence = targetOrSequence as SequenceItem[]
        const allAnimations: Animation[] = []
        let currentAnimations: Animation[] = []
        let aborted = false
        const cancel = () => {
          aborted = true
          allAnimations.forEach(animation => animation.cancel())
        }

        const finished = (async () => {
          for (const [seqTarget, seqProps, seqOpts] of sequence) {
            if (aborted) throw new DOMException('Animation canceled', 'AbortError')
            const elements = resolveElements(seqTarget, scope.current)
            currentAnimations = start(elements, seqProps, seqOpts)
            allAnimations.push(...currentAnimations)
            // Wait for this step to finish before proceeding
            if (currentAnimations.length > 0) {
              await Promise.all(currentAnimations.map((a) => a.finished))
            }
          }
        })()
        const sequences = activeSequences.current
        sequences.add(cancel)
        const remove = () => { sequences.delete(cancel) }
        void finished.then(remove, remove)

        return {
          pause: () => pauseRunning(currentAnimations),
          resume: () => resumePaused(currentAnimations),
          cancel,
          finished,
        }
      }

      // Single target overload
      const target = targetOrSequence as AnimateTarget
      const elements = resolveElements(target, scope.current)
      if (!props || elements.length === 0) {
        return { pause: noop, resume: noop, cancel: noop, finished: Promise.resolve() }
      }

      return createControls(start(elements, props, options))
    },
    [start],
  )

  return [scope, animate as AnimateFunction]
}
