# Forge Motion

Forge Motion ships inside `wss3-forge`. Import its components and hooks from the main package and load the full Forge stylesheet once in the app entry.

```tsx
import { Motion, AnimatePresence, Stagger, Magnetic, Tilt } from 'wss3-forge'
import 'wss3-forge/styles'
```

The full stylesheet includes the animation and motion keyframes. Apps that load styles in slices can import `wss3-forge/styles/animations.css` for transition utilities and `wss3-forge/styles/motion.css` for effects such as Marquee and Shimmer.

Wrap your app in `ForgeProvider` to set its motion policy. `motionScale` multiplies the translation and scale deltas in `Motion` and the travel distance in `RevealOnScroll`. The `reducedMotion` policy makes `Motion` transitions immediate when reduction is active.

## Core

### `Motion`

Animatable element wrapper. The most general motion primitive.

| Prop | Type | Default |
|---|---|---|
| `initial` | `MotionProperties \| string \| false` | none |
| `animate` | `MotionProperties \| string \| false` | none |
| `exit` | `MotionProperties \| string \| false` | none |
| `whileHover` | `MotionProperties \| string \| false` | none |
| `whileTap` | `MotionProperties \| string \| false` | none |
| `whileInView` | `MotionProperties \| string \| false` | none |
| `whileFocus` | `MotionProperties \| string \| false` | none |
| `whileDrag` | `MotionProperties \| string \| false` | none |
| `viewport` | `{ once?: boolean, threshold?: number, margin?: string }` | `{ once: true, threshold: 0.15, margin: '0px' }` |
| `transition` | `MotionTransition` | `{ duration: 'fast', easing: 'standard', delay: 0 }` |
| `variants` | `Record<string, MotionProperties>` | none |
| `as` | `ElementType` | `'div'` |
| `drag` | `boolean \| 'x' \| 'y'` | `false` |
| `dragConstraints` | `{ top?, bottom?, left?, right? } \| RefObject` | none |
| `dragElastic` | `number` (0-1) | `0.35` |
| `dragSnapToOrigin` | `boolean` | `false` |
| `dragMomentum` | `boolean` | `true` |
| `onDragStart`, `onDrag`, `onDragEnd` | `(event, info) => void` | none |
| `layout` | `boolean \| 'position' \| 'size'` | `false` |
| `layoutId` | `string` | none |
| `layoutTransition` | `MotionTransition` | uses the resolved transition when omitted |
| `onAnimationComplete` | `() => void` | none |
| `onExitComplete` | `() => void` | none |

`MotionProperties` supports `opacity`, `x`, `y`, `scale`, `scaleX`, `scaleY`, `rotate`, `backgroundColor`, `color`, `borderColor`, `borderRadius`, `filter` and `boxShadow`.

For a mount transition, `initial` sets the starting style and `animate` sets the next-frame target. Omit `initial` or set `initial={false}` to start directly at `animate`. An array on `animate` can still play keyframes. Updating the active scalar `animate` target transitions from the current style.

Use arrays on `animate` for keyframes. The longest array sets the number of evenly spaced steps, with offsets rounded to whole percentages. Shorter arrays hold their final value through the remaining steps, and scalar values stay constant. A single-step sequence and arrays in other states resolve to the final value.

`MotionTransition` accepts duration tokens or milliseconds and easing tokens or a CSS easing string. `delay`, `staggerChildren` and `delayChildren` use milliseconds. `when` accepts `beforeChildren` or `afterChildren`. The default duration is `fast` (150 ms) and the default easing is `standard`.

Under reduced motion, `Motion` skips the mount transition and keyframe playback. It applies the active target immediately, with array properties resolved to their final values. Translation and scale deltas become zero. Rotation and properties such as opacity still reach their target values.

`onAnimationComplete` responds to the element's own CSS animation or transition end events. Keep essential logic independent of this callback, since a target change that produces no CSS end event may leave it uncalled. Under reduced motion, `Motion` schedules the callback as soon as the target applies.

Gesture states select one complete target in priority order. Exit comes first, then drag, tap, keyboard focus, hover, in-view and the normal animation state. Include any values you need to preserve in the active target.

`whileHover` uses pointer entry and leave events, which may also occur on touch. Keep essential actions available without a hover gesture. `whileTap` follows pointer down until release, cancellation or leave. Use a button for actions so it responds to keyboard activation independently of the gesture effect. `whileFocus` follows Forge keyboard modality and can respond to keyboard focus on a descendant.

`whileInView` observes the document viewport. Scrollable ancestors can clip the observed element. `threshold` is the minimum visible fraction needed to enter and `margin` adjusts the viewport bounds. Set `once: false` to restore the resting target after the element leaves the viewport, so it can enter again. Reduced motion skips the observer and selects the in-view target immediately when no higher-priority state is active.

```tsx
<Motion
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 'snappy', easing: 'swift' }}
>
  Hello
</Motion>
```

#### Variants and orchestration

Define named `MotionProperties` targets in `variants`. Set a named `animate` on a parent with variants and omit `animate` from descendants that should inherit it. Each descendant uses its own variant map. A layout wrapper can pass down the name, and an explicit descendant `animate` takes precedence. Give each element its own `initial`, `exit` or gesture state when it needs one.

Set `delayChildren` and `staggerChildren` on the parent transition to delay direct child positions. The order follows the React children of that Motion element. A single wrapper occupies one position, so use direct Motion children for individual stagger. Add `when: 'beforeChildren'` to run the parent first. The parent's delay and duration are added to the children's own timing.

`when: 'afterChildren'` schedules the parent after the longest declared direct Motion child transition. A child's duration and delay come from `MotionConfig` and its own transition, and its scheduled stagger contributes to the total. The parent's own delay applies afterward. This works with scalar targets and keyframes. A wrapper or custom component whose child timing is hidden uses a parent-duration estimate. This schedules CSS timing from the props without watching descendant completion events. Reduced motion applies the targets immediately.

#### Drag

Use `drag` for both axes or `drag="x"` and `drag="y"` for one axis. Drag starts when a pointer presses the element, and `whileDrag` supplies its active visual state. Offer a keyboard control for the same task when moving the element changes an application value. For a numeric setting, use Forge `Slider`.

`dragConstraints` accepts signed pixel limits from the starting layout position or a ref to a bounding element. Forge measures the ref when each gesture begins. `dragElastic` controls how far the pointer can pull past those limits while held. It defaults to `0.35`. Use `0` for a hard limit and `1` for the full pointer displacement.

On release, `dragSnapToOrigin` takes precedence over `dragMomentum`. Snapping returns the drag translation to zero. Momentum uses recent pointer velocity and keeps the release movement within the constraints. With both options off, the element settles at its last permitted offset. Reduced motion keeps direct dragging available, skips inertia and makes snap immediate.

`onDragStart`, `onDrag` and `onDragEnd` receive the original `PointerEvent` and a `DragInfo` object. `point` uses viewport pixels, `offset` reports the element's drag translation in pixels during movement and release, and `velocity` uses pixels per second. The start callback reports zero offset and velocity. The end callback runs before snap or momentum, and receives `pointerup` or `pointercancel`.

#### Layout

Use `layout` on a Motion element that stays mounted and rerenders when its box changes. `true` animates position and size, `"position"` moves the element while its size changes immediately, and `"size"` animates size at the new position. Forge measures ordinary layout relative to the document scroll position. Elements within a fixed ancestor use viewport coordinates. Use a stable scroll position when measuring inside an independently scrolling container.

Use `layoutId` for a handoff between elements. Place the same ID on the outgoing element and its incoming replacement. The registry is shared, so use a separate ID per independent interaction. React `useId` can provide one value to reuse within an interaction. Layout playback uses the destination's `layoutTransition` object when supplied and the resolved `MotionConfig` and element `transition` otherwise. Missing duration and easing default to `fast` and `standard`.

Forge plays the transform through the Web Animations API and fades a shared destination into place. Reduced motion, zero duration or unavailable playback applies the destination layout immediately. Only duration and easing control layout playback. Keep the final layout responsive so content stays inside its container during and after the animation.

### `AnimatePresence`

Keep `AnimatePresence` mounted around conditional, keyed `Motion` children. Give each child a stable key and an `exit` target. Forge retains the exiting node through the resolved exit timing, including any `afterChildren` delay. When the browser runs CSS transitions, Forge waits for their actual completion. Without an active transition it uses the resolved timing. Reduced motion schedules removal immediately.

In `sync`, entering and exiting children can overlap. In `wait`, incoming children wait for active exits and only the latest requested children can enter. Reintroducing an exiting key cancels its exit. `onExitComplete` runs once when a completed exit leaves no other exits active. A canceled exit alone does not fire it.

In `popLayout`, exiting children keep their captured positions out of normal flow. Put them inside a positioned container. When using a custom direct child, forward the injected `isPresent`, `onExitComplete`, `style` and ref to its Motion element so Forge can measure and complete its exit.

| Prop | Type | Default |
|---|---|---|
| `children` | `ReactNode` | required |
| `mode` | `'sync' \| 'wait' \| 'popLayout'` | `'sync'` |
| `initial` | `boolean` | `true` (first children animate in) |
| `onExitComplete` | `() => void` | none |

```tsx
<AnimatePresence mode="wait">
  {isOpen && (
    <Motion key="panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      Panel
    </Motion>
  )}
</AnimatePresence>
```

### `MotionConfig`

Sets transition defaults for descendants. Nested `MotionConfig` values override matching parent fields, and a `Motion` transition can override individual fields again.

| Prop | Type |
|---|---|
| `transition` | `MotionTransition` |
| `children` | `ReactNode` |

```tsx
<MotionConfig transition={{ duration: 'relaxed', easing: 'swift' }}>
  <AppTree />
</MotionConfig>
```

`useMotionConfig()` reads the current default.

<a id="stagger"></a>
### `Stagger`

Animates children one after another. No per-child wrapping needed.

| Prop | Type | Default |
|---|---|---|
| `from` | `MotionProperties` | `{ opacity: 0, y: 20 }` |
| `to` | `MotionProperties` | `{ opacity: 1, y: 0 }` |
| `transition` | `MotionTransition` | `{ duration: 'snappy', easing: 'swift' }` |
| `stagger` | `number` (ms between children) | `60` |
| `baseDelay` | `number` (ms before first child) | `0` |

```tsx
<Stagger stagger={80}>
  {items.map(item => <Card key={item.id}>{item.title}</Card>)}
</Stagger>
```

### `ViewTransition`

Tags a child with `view-transition-name` for the native View Transitions API. No-op on unsupported browsers.

| Prop | Type |
|---|---|
| `name` | `string` (required) |
| `children` | `ReactNode` |

`useViewTransition()` returns a callback to trigger a transition imperatively.

## Scroll components

### `RevealOnScroll`

Fades and translates a child when it enters the viewport.

| Prop | Type | Default |
|---|---|---|
| `direction` | `'up' \| 'down' \| 'left' \| 'right' \| 'none'` | `'up'` |
| `distance` | `number` (px) | `40` |
| `duration` | `DurationKey \| number` | `'relaxed'` |
| `easing` | `EasingKey \| string` | `'swift'` |
| `delay` | `number` (ms) | `0` |
| `offset` | `number` (px, positive reveals earlier) | `0` |
| `once` | `boolean` | `true` |

### `Parallax`

Translates a child as the page scrolls vertically. `axis` chooses where the offset is applied. Reduced motion leaves the child in its normal position.

| Prop | Type | Default |
|---|---|---|
| `speed` | `number`, multiplier for vertical distance from viewport centre | `0.3` |
| `axis` | `'x' \| 'y'` | `'y'` |
| `as` | `ElementType` | `'div'` |

<a id="sticky-section"></a>
### `StickySection`

Tall container with a 100vh inner sticky frame. Useful for scroll-jacked phases.

| Prop | Type | Default |
|---|---|---|
| `heightVh` | `number` (total scroll length in viewport heights) | `3` |
| `children` | `(render: { progress: number }) => ReactNode` | required |

```tsx
<StickySection heightVh={5}>
  {({ progress }) => (
    <Motion animate={{ opacity: phase(progress, 0.2, 0.8) }}>Phased</Motion>
  )}
</StickySection>
```

## Gesture components

### `Magnetic`

Pulls its child toward the cursor inside a radius.

| Prop | Type | Default |
|---|---|---|
| `radius` | `number` (px) | `120` |
| `strength` | `number` (fraction of radius) | `0.3` |
| `damping` | `number` (0-1, lower = smoother) | `0.08` |

### `Tilt`

3D perspective tilt following the cursor.

| Prop | Type | Default |
|---|---|---|
| `intensity` | `number` (degrees) | `10` |
| `perspective` | `number` (px) | `800` |
| `damping` | `number` | `0.15` |
| `scale` | `boolean` | `true` |
| `shine` | `boolean` | `false` |
| `shineColor` | `string` | `'rgba(255,255,255,0.15)'` |
| `borderRadius` | `string \| number` | `'var(--radius-lg)'` |

### `Spotlight`

Follows the cursor with a soft tinted halo.

| Prop | Type | Default |
|---|---|---|
| `radius` | `number` (px) | `240` |
| `color` | `string` | `'rgba(163,91,255,0.35)'` |
| `damping` | `number` | `0.15` |
| `blendMode` | CSS `mixBlendMode` | `'screen'` |
| `borderRadius` | `string \| number` | `'var(--radius-lg)'` |

## Text effects

Every text effect takes `children` (the text or ReactNode) and component-specific options. Full props are exported as TypeScript types.

| Component | Prop types exported |
|---|---|
| `GradientText` | `GradientTextProps` |
| `Typewriter` | `TypewriterProps` |
| `Kinetic` | `KineticProps` |
| `Cipher` | `CipherProps` |
| `TextShimmer` | `TextShimmerProps` |
| `NumberCounter` | `NumberCounterProps` |
| `CircularText` | `CircularTextProps` |

## Visual effects

| Component | Prop types exported | Purpose |
|---|---|---|
| `Marquee` | `MarqueeProps` | Scrolls a sequence left (`ltr`), right (`rtl`), up or down. `duration` sets seconds per pass (30 by default), `gap` sets pixels between items (32 by default). Bind a visible pause/resume button to `paused`. Keyboard focus pauses playback, and `pauseOnHover` defaults to true. Use `fadeEdges` for a 64px edge fade, or a number for a custom fade. Vertical strips default to 16rem tall. A reduced-motion strip displays the original items once and can be scrolled if its height is constrained. |
| `GlowArea` | `GlowAreaProps` | Soft glow wrapper |
| `Shimmer` | `ShimmerProps` | Linear shimmer pass |
| `Aura` | `AuraProps` | Pulsing halo |
| `Breathe` | `BreatheProps` | Slow scale breathe |
| `Orbital` | `OrbitalProps` | Children orbit a center point |
| `Confetti` | `ConfettiProps` | Burst of particles |
| `Shine` | `ShineProps` | Diagonal highlight sweep |
| `FlipCard` | `FlipCardProps` | Two-sided card flip |
| `ScratchCard` | `ScratchCardProps` | Drag-to-reveal surface |
| `HoloEffect` | `HoloEffectProps` | Holographic sheen |
| `MatteEffect` | `MatteEffectProps` | Matte finish wrapper |
| `CardStack` | `CardStackProps` | Swipeable card deck |
| `SpinCard` | `SpinCardProps` | Rotate-on-hover card |
| `Sticker` | `StickerProps` | Peel/stick interaction |
| `InteractiveSticker` | `InteractiveStickerProps` | Draggable sticker |

## Canvas backgrounds

These decorative effects draw on `<canvas>`. Their frame loops pause outside the viewport or while the document is hidden. `MeshGradient` redraws a static image on resize under reduced motion, and `NetworkGraph` shows its final diagram.

| Component | Prop types exported | Purpose |
|---|---|---|
| `Starfield` | `StarfieldProps` | Star dots, drift and parallax |
| `ConstellationGrid` | `ConstellationGridProps` | Connected nodes grid |
| `ParticleField` | `ParticleFieldProps` | Drifting particles |
| `MeshGradient` | `MeshGradientProps` | Animated gradient mesh |
| `NetworkGraph` | `NetworkGraphProps` | Interactive node/edge graph |

## Hooks

### `useMotionValue<T>(initial)`

A stable value you can read, write or subscribe to without triggering a React render. `on(listener)` returns an unsubscribe function and reports future changes. Read `.get()` when a subscriber also needs the current value.

```tsx
const x = useMotionValue(0)
x.set(100)
x.get()               // 100
const unsubscribe = x.on(value => console.log(value))
```

### `useMotionValueState<T>(motionValue)`

Reads the latest sample as React state and subscribes to future changes. Use this hook when rendering depends on the value.

### `useTransform(motionValue, input, output)`

Derive one motion value from another with a mapping function or equal-length numeric ranges. Range mapping interpolates between ascending input stops and clamps outside them. Numeric ranges and scalar mappings can update immediately when their configuration changes. Object and function outputs update with source changes.

```tsx
const scroll = useMotionValue(0)
const opacity = useTransform(scroll, [0, 300], [1, 0])
```

### `useSpring(target, options?)`

Pass a numeric React target. The returned `MotionValue<number>` starts at the initial target and keeps its identity as targets change. Retargeting keeps the active velocity. Changing the spring configuration starts from the displayed value. The default configuration is `stiff`, and explicit stiffness, damping, mass or precision takes precedence over preset defaults. Read the value with `useMotionValueState` when React rendering depends on it. Reduced motion applies the latest target directly.

### `useAnimate()`

Returns `[scope, animate]`. Attach the scope to the element that owns the animation. `useAnimate<HTMLDivElement>()` gives a typed div ref. String selectors query descendants of the scope. You can also pass an element, a ref or an array of elements directly.

Each call returns `AnimationControls` with `pause()`, `resume()`, `cancel()` and `finished`. Await `controls.finished` to continue after playback. Cancellation during playback rejects it with `AbortError`, so handle that rejection when awaiting it. Pause and resume act on the current step. The final effect remains visible until another effect replaces it, you cancel it, or the hook unmounts.

A scalar starts at the current style. Arrays provide explicit keyframes. Use `duration`, `easing` and `delay` to set timing. Numeric duration and delay use milliseconds, and duration and easing also accept Forge tokens. Reduced motion applies final values immediately, including when the preference changes during playback.

Pass tuples to run steps in order. All elements matched in one step animate together. For parallel sequences or independent actions, start separate calls and wait for their `finished` promises together.

```tsx
const [scope, animate] = useAnimate<HTMLDivElement>()
const controls = animate('[data-item]', { opacity: [0, 1] }, { duration: 'fast' })
await controls.finished
```

### Scroll hooks

| Hook | Returns | Purpose |
|---|---|---|
| `useInView(ref, options?)` | `boolean` | True when `ref` enters the viewport |
| `useScrollReveal(ref, options?)` | `{ inView, phase }` | Scroll-reveal state for a single element |
| `useScrollProgress(ref)` | `number` | Element progress through the viewport, from 0 to 1 |
| `useParallax(ref, speed?)` | `number` | Pixel offset from a reference element, zero under reduced motion |
| `usePageScroll()` | `{ y, progress, direction }` | Window position, progress and `up`, `down` or `idle` |
| `useScrollMotion(options?)` | `ScrollMotionValues` | Both axes' positions and progress as MotionValues |
| `useScrollVelocity(scrollValue)` | `MotionValue<number>` | Smoothed velocity in pixels per second |
| `scrollPhase(progress, from, to)` | `number` | Clamp 0..1 between two thresholds |

`useScrollMotion({ container, target, offset })` defaults to the window. An optional `container` ref selects another scrollport. Without a target, progress is the fraction of that scrollport's scroll range. A target ref reads progress between two boundary intersections on both axes. The default `['start end', 'end start']` tracks travel across the scrollport. Each string gives the target edge first and the scrollport edge second. Edges accept `start`, `center`, `end`, unitless ratios such as `0.5`, percentages and `px`. An incomplete or invalid pair uses the default. Progress clamps to 0–1. To receive measurements when nested content resizes, put that content in one direct wrapper.

Reduced motion sets `useScrollMotion` progress to 1 and stops its measurements. Use `usePageScroll` if a progress indicator needs to keep tracking the window as it scrolls or resizes. Use `useReducedMotion` to disable custom visual transforms driven by mapped values. For a direction-aware header, retain access when focus enters it.

### Gesture hooks

| Hook | Purpose |
|---|---|
| `useCursorPosition(ref, options?)` | Smoothed cursor coords relative to a ref |
| `useMagneticAttraction(cursor, radius?, strength?)` | Underlying math behind `Magnetic` |
| `useTilt(cursor, intensity?)` | Underlying math behind `Tilt` |

`useCursorPosition` schedules frames after pointer input and stops at rest. The default damping is 0.12. Use 1 for the exact pointer sample or 0 for inside state only. Use `trackOutside` for window-wide input, where normalized coordinates can fall outside -1 to 1. Reduced motion resets the cursor to rest.

### `useReducedMotion()`

```tsx
const reduced = useReducedMotion()   // boolean
```

`ForgeProvider` defaults to `auto` at the root and follows live system `prefers-reduced-motion` changes. A nested provider inherits the resolved parent preference unless it sets its own policy. Explicit `auto` follows the system independently, `always` forces reduced motion, and `never` opts into normal motion. The hook also follows the system preference outside a provider.

React portals retain the policy of their logical React parent. CSS follows the DOM. Forge's native Dialog layer mirrors the resolved policy onto its portal boundary so descendants keep their local CSS setting. When creating a raw portal, keep it under the intended provider DOM or give the portal content its own ForgeProvider scope.

`Motion`, `useSpring` and `useAnimate` settle to their final states in reduced mode. Disable decorative parallax, autoplay and custom animation loops, and keep the content, keyboard actions and functional direct gestures available. [Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

## Performance

Favor short `transform` and `opacity` animations when they express the same change. A browser can often composite them without recalculating layout. Measure expensive effects and use `will-change` sparingly after profiling. `Motion` does not apply the hint automatically.

Use a `MotionValue` subscription to update a visual target that does not affect React markup. Read the initial value with `.get()`, then subscribe with `.on(listener)` and return its unsubscribe function from your effect. Use `useMotionValueState` for values that change rendered content.

Save `requestAnimationFrame` for work that needs a frame. Cancel custom decorative loops when their surface is offscreen, the document is hidden, reduced motion is enabled, or the component unmounts. Inspect a recording around the actual interaction for React commits, browser layout and paint.

## Tokens and helpers

Imported from the main package. See [tokens.md](tokens.md) for full table.

```tsx
import {
  DURATIONS, EASINGS, SPRINGS, MOTION_SCALES,
  resolveDuration, resolveEasing, resolveSpring,
  spring, springPreset, springMulti,
  dampedLerp, lerp, clamp, phase
} from 'wss3-forge'
```

- `DURATIONS`: `instant=0`, `micro=100`, `fast=150`, `snappy=200`, `base=300`, `relaxed=500`, `slow=800`, `stately=1200` (ms)
- `EASINGS`: `linear, standard, emphasized, decelerate, accelerate, overshoot, anticipate, elastic, swift, gentle, bounce, smooth`
- `SPRINGS`: `stiff, bouncy, gentle, wobbly, molasses`
- `MOTION_SCALES`: `subtle=0.5, normal=1, dramatic=1.8`
- `spring(from, to, options)` starts a scalar browser animation. Its `onUpdate(value, velocity)` runs once per frame and includes the exact settled value. Use `initialVelocity` to carry momentum. The positional `from` sets the starting value.
- `springPreset(from, to, preset, options)` uses a named spring's stiffness, damping and mass. Accepts precision, initial velocity and callbacks.
- `springMulti(from, to, options)` advances the numeric keys supplied in `from` together. Omitted targets keep their starting values. `onUpdate` receives a snapshot of every value and completion waits for all dimensions.
- Both handles expose `state()`, `setTarget(...)` and `stop()`. A redirect preserves the current value and velocity. Omitted keys in a multiple-value redirect keep their existing targets. Stopping suppresses completion, and a later target resumes from the stopped state.

Pass positive finite stiffness, mass and precision, and nonnegative finite damping. Invalid settings use solver defaults. Use positive damping for an animation that must settle. Gate imperative springs with `useReducedMotion` and stop them on cleanup. Use `Motion` transitions for duration and easing, and `useSpring` or the spring functions for physics.
- `lerp(a, b, t)`: linear interpolation
- `dampedLerp(current, target, factor = 0.08)`: moves the current value by a fixed fraction of the remaining distance on each call.
- `clamp(value, min, max)`
- `phase(progress, from, to)`: maps `progress` in `[from, to]` to `[0, 1]`, clamped

## `MorphIcon`

SVG icon that morphs between shapes.

```tsx
import { MorphIcon, ICON_PATHS } from 'wss3-forge'

<MorphIcon path={isOpen ? ICON_PATHS.menu : ICON_PATHS.close} size={24} />
```

`ICON_PATHS` exposes the bundled paths. `usePathMorph(from, to, progress)` interpolates between them.

## Rules for AI

1. Do not reimplement motion logic. Use `Motion`, `AnimatePresence`, `Stagger`, and `RevealOnScroll` for 90% of animation needs.
2. Respect `useReducedMotion()` in any custom animation you build on top of motion primitives.
3. Use named duration and easing keys (`'fast'`, `'swift'`) not raw numbers unless the source explicitly requires ms.
4. Do not chain CSS `transition` outside the motion system for values that motion components already animate (opacity, transform).
5. Use `ForgeProvider.motionScale` to set the travel of `Motion` and `RevealOnScroll` across the provider. Pass the original distances and scale values so Forge applies the multiplier once.
