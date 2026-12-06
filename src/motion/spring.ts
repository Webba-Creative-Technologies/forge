// FORGE MOTION -- SPRING SOLVER
// Tiny zero-dependency spring integrator. Runs a semi-implicit Euler loop
// on rAF and drives a scalar `value` from `from` -> `to` using stiffness /
// damping / mass. Components and hooks compose this solver to build richer
// motion primitives (useSpring, useMotionValue, magnetic/tilt easing).
//
// Design notes:
// - Scalar only for `spring()`. Use `springMulti()` for multi-dimensional.
// - Bounded frame deltas and substeps keep the integrator stable.
// - Stops when velocity and displacement are both below `precision`.

import type { SpringConfig, SpringKey } from './tokens'
import { SPRINGS } from './tokens'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SpringState {
  value: number
  velocity: number
}

export interface SpringHandle {
  /** Stop the animation immediately. Idempotent. */
  stop: () => void
  /** Redirect from the current state, resuming a stopped or settled spring. */
  setTarget: (to: number) => void
  /** Read the current state synchronously. */
  state: () => SpringState
}

export interface SpringOptions extends Partial<SpringConfig> {
  /** Initial velocity. Useful for continuing momentum from drag. */
  initialVelocity?: number
  /** Called on every frame with the current value. */
  onUpdate: (value: number, velocity: number) => void
  /** Called once when the solver settles. */
  onComplete?: () => void
  /** Displacement and velocity threshold for settling. Defaults to 0.01. */
  precision?: number
}

export interface SpringMultiHandle {
  /** Stop the animation immediately. Idempotent. */
  stop: () => void
  /** Redirect named dimensions, preserving omitted targets and current velocities. */
  setTarget: (to: Record<string, number>) => void
  /** Read the current state of every dimension synchronously. */
  state: () => Record<string, { value: number; velocity: number }>
}

const DEFAULT_PRECISION = 0.01
const DEFAULT_DELTA = 1 / 60
const MAX_DELTA = 1 / 30
const MAX_SUBSTEPS = 128

function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback
}

function resolveSolver(options: Partial<SpringConfig>) {
  const stiffness = finiteOr(options.stiffness, 180)
  const damping = finiteOr(options.damping, 12)
  const candidateMass = finiteOr(options.mass, 1)
  const mass = candidateMass > 0 ? candidateMass : 1
  const precision = finiteOr(options.precision, DEFAULT_PRECISION)
  return {
    attraction: (stiffness > 0 ? stiffness : 180) / mass,
    friction: (damping >= 0 ? damping : 12) / mass,
    precision: precision > 0 ? precision : DEFAULT_PRECISION
  }
}

function frameDelta(now: number, prev: number | undefined): number {
  return prev === undefined ? DEFAULT_DELTA : Math.max(0, Math.min(MAX_DELTA, (now - prev) / 1000))
}

function advanceSpring(state: SpringState, target: number, seconds: number, attraction: number, friction: number) {
  // Keep the explicit damping and restoring forces below the step's stability limit.
  const substeps = Math.max(1, Math.ceil(seconds * Math.max(Math.sqrt(attraction), friction)))
  if (substeps <= MAX_SUBSTEPS) {
    const dt = seconds / substeps
    for (let count = 0; count < substeps; count++) {
      state.velocity -= (attraction * (state.value - target) + friction * state.velocity) * dt
      state.value += state.velocity * dt
    }
    if (Number.isFinite(state.value) && Number.isFinite(state.velocity)) return
  }
  // A configuration outside the bounded integration range must still settle.
  state.value = target
  state.velocity = 0
}

function isSettled(state: SpringState, target: number, precision: number) {
  return Math.abs(state.velocity) < precision && Math.abs(state.value - target) < precision
}

/**
 * Start a browser spring from `from` to `to`. The handle can stop or redirect
 * the animation from its current value and velocity. Imperative springs need
 * caller-controlled cleanup and reduced-motion handling.
 *
 * @example
 *   const handle = spring(0, 100, {
 *     stiffness: 180,
 *     damping: 12,
 *     mass: 1,
 *     onUpdate: (v) => { el.style.transform = `translateX(${v}px)` }
 *   })
 *   // later
 *   handle.stop()
 */
export function spring(
  from: number,
  to: number,
  options: SpringOptions
): SpringHandle {
  const { attraction, friction, precision } = resolveSolver(options)
  const state = { value: finiteOr(from, finiteOr(to, 0)), velocity: finiteOr(options.initialVelocity, 0) }
  let target = finiteOr(to, state.value)
  let raf = 0
  let running = true
  let generation = 0
  let previousFrame: number | undefined

  const step = (now: number) => {
    if (!running) return
    const currentGeneration = generation
    const currentTarget = target
    const delta = frameDelta(now, previousFrame)
    previousFrame = now
    advanceSpring(state, currentTarget, delta, attraction, friction)
    const settled = isSettled(state, currentTarget, precision)
    if (settled) {
      state.value = currentTarget
      state.velocity = 0
    }
    options.onUpdate(state.value, state.velocity)
    if (!running || generation !== currentGeneration) return
    if (settled && target === currentTarget) {
      running = false
      options.onComplete?.()
    } else {
      raf = requestAnimationFrame(step)
    }
  }

  raf = requestAnimationFrame(step)

  return {
    stop: () => {
      if (!running) return
      running = false
      generation++
      cancelAnimationFrame(raf)
    },
    setTarget: (next: number) => {
      if (!Number.isFinite(next)) return
      target = next
      if (!running) {
        running = true
        previousFrame = undefined
        raf = requestAnimationFrame(step)
      }
    },
    state: () => ({ ...state })
  }
}

/**
 * Start a scalar spring with a preset from SPRINGS. Accepts optional precision and initial velocity.
 *
 * @example
 *   springPreset(0, 1, 'bouncy', { onUpdate: v => console.log(v) })
 */
export function springPreset(
  from: number,
  to: number,
  preset: SpringKey,
  options: Omit<SpringOptions, 'stiffness' | 'damping' | 'mass'>
): SpringHandle {
  return spring(from, to, { ...SPRINGS[preset], ...options })
}

/**
 * Pure helper: exponential damping step. Useful for cursor smoothing
 * (`value += (target - value) * factor`) where a full spring is overkill.
 *
 * @example
 *   smoothX = dampedLerp(smoothX, mouse.x, 0.08)
 */
export function dampedLerp(current: number, target: number, factor = 0.08): number {
  return current + (target - current) * factor
}

/**
 * Pure helper: linear interpolation between a and b at parameter t in [0, 1].
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Pure helper: clamp a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Map a scroll position (or any scalar) to a 0-1 phase between [start, end],
 * with the edges clamped. Great for scroll-linked animations.
 *
 * @example
 *   const p = phase(scrollY, 200, 800) // 0 before 200, 1 after 800
 */
export function phase(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0
  return clamp((value - start) / (end - start), 0, 1)
}

// ---------------------------------------------------------------------------
// Multi-dimensional spring
// ---------------------------------------------------------------------------

export type SpringMultiOptions = Partial<SpringConfig> & {
  precision?: number
}

/**
 * Animate the dimensions named by from with one shared spring config. Omitted
 * target keys keep their values. Completion waits until all dimensions settle.
 *
 * @example
 *   const h = springMulti(
 *     { x: 0, y: 0 },
 *     { x: 200, y: 100 },
 *     {
 *       stiffness: 180,
 *       damping: 12,
 *       onUpdate: (vals) => {
 *         el.style.transform = `translate(${vals.x}px, ${vals.y}px)`
 *       }
 *     }
 *   )
 */
export function springMulti(
  from: Record<string, number>,
  to: Record<string, number>,
  options: SpringMultiOptions & {
    onUpdate: (values: Record<string, number>) => void
    onComplete?: () => void
  }
): SpringMultiHandle {
  const { attraction, friction, precision } = resolveSolver(options)
  const dimensions = Object.entries(from).map(([key, start]) => {
    const value = finiteOr(start, finiteOr(to[key], 0))
    return { key, value, velocity: 0, target: finiteOr(to[key], value) }
  })
  let raf = 0
  let running = true
  let generation = 0
  let targetVersion = 0
  let previousFrame: number | undefined

  const step = (now: number) => {
    if (!running) return
    const currentGeneration = generation
    const currentVersion = targetVersion
    const delta = frameDelta(now, previousFrame)
    previousFrame = now
    for (const dimension of dimensions) {
      advanceSpring(dimension, dimension.target, delta, attraction, friction)
    }
    const settled = dimensions.every(dimension => isSettled(dimension, dimension.target, precision))
    if (settled) {
      for (const dimension of dimensions) {
        dimension.value = dimension.target
        dimension.velocity = 0
      }
    }
    options.onUpdate(Object.fromEntries(dimensions.map(({ key, value }) => [key, value])))
    if (!running || generation !== currentGeneration) return
    if (settled && targetVersion === currentVersion) {
      running = false
      options.onComplete?.()
    } else {
      raf = requestAnimationFrame(step)
    }
  }

  raf = requestAnimationFrame(step)

  return {
    stop: () => {
      if (!running) return
      running = false
      generation++
      cancelAnimationFrame(raf)
    },
    setTarget: (next: Record<string, number>) => {
      let accepted = false
      for (const dimension of dimensions) {
        const value = next[dimension.key]
        if (!Object.prototype.hasOwnProperty.call(next, dimension.key) || !Number.isFinite(value)) continue
        if (value !== dimension.target) targetVersion++
        dimension.target = value
        accepted = true
      }
      if (accepted && !running) {
        running = true
        previousFrame = undefined
        raf = requestAnimationFrame(step)
      }
    },
    state: () => Object.fromEntries(dimensions.map(({ key, value, velocity }) => [key, { value, velocity }]))
  }
}
