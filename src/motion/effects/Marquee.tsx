import { Children, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import '../../styles/motion.css'

export interface MarqueeProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Seconds per full pass of the original sequence. @default 30 */
  duration?: number
  /** ltr moves the track left, rtl moves it right. @default 'ltr' */
  direction?: 'ltr' | 'rtl' | 'up' | 'down'
  /** Gap between items and between repetitions, in pixels. @default 32 */
  gap?: number
  /** Pause when the pointer is over the strip. Keyboard focus always pauses it. @default true */
  pauseOnHover?: boolean
  /** Pause playback at its current position. @default false */
  paused?: boolean
  /** Fade the moving edges. true uses 64px, constrained by the viewport. @default false */
  fadeEdges?: boolean | number
}

const useMeasuredLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** A visual copy must not mount the consumer's components or register duplicate form controls. */
function copySeries(original: HTMLElement, target: HTMLElement, detachedForm: string) {
  const snapshot = original.ownerDocument.createDocumentFragment()
  for (const child of Array.from(original.childNodes)) snapshot.appendChild(child.cloneNode(true))
  for (const node of snapshot.querySelectorAll('[id], [name], [autofocus]')) {
    node.removeAttribute('id')
    node.removeAttribute('name')
    node.removeAttribute('autofocus')
  }
  // Inert controls still participate in their ancestor form's validation and implicit submit.
  for (const control of snapshot.querySelectorAll('button, input, select, textarea, fieldset, output, object')) {
    control.setAttribute('form', detachedForm)
  }
  target.inert = true
  target.replaceChildren(snapshot)
}

export function Marquee({
  children, duration = 30, direction = 'ltr', gap = 32, pauseOnHover = true, paused = false,
  fadeEdges = false, style, className, onBlur, ...props
}: MarqueeProps) {
  const reduced = useReducedMotion()
  const wrapper = useRef<HTMLDivElement>(null)
  const original = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const detachedForm = useId()
  const [seriesCount, setSeriesCount] = useState(2)
  const vertical = direction === 'up' || direction === 'down'
  const items = Children.toArray(children)
  const moving = !reduced && items.length > 0 && Number.isFinite(duration) && duration > 0
  const copies = moving ? seriesCount : 1

  useMeasuredLayout(() => {
    const viewport = wrapper.current
    const series = original.current
    if (!moving || !viewport || !series) return
    const measure = () => {
      const axis = vertical ? 'height' : 'width'
      const step = series.getBoundingClientRect()[axis]
      const extent = viewport.getBoundingClientRect()[axis]
      if (step > 0 && extent > 0) setSeriesCount(Math.max(2, Math.ceil(extent / step) + 1))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(series)
    return () => observer.disconnect()
  }, [moving, vertical])

  useMeasuredLayout(() => {
    const source = original.current
    const belt = track.current
    if (!moving || !source || !belt) return
    const sync = () => {
      for (const clone of belt.querySelectorAll<HTMLElement>(':scope > [data-marquee-copy]')) copySeries(source, clone, detachedForm)
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(source, { attributes: true, childList: true, subtree: true, characterData: true })
    source.addEventListener('input', sync)
    source.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      source.removeEventListener('input', sync)
      source.removeEventListener('change', sync)
    }
  }, [moving, copies, detachedForm])

  const fade = fadeEdges === true ? 64 : Number(fadeEdges)
  const styles = {
    '--marquee-gap': `${Number.isFinite(gap) ? Math.max(gap, 0) : 32}px`,
    '--marquee-duration': `${duration}s`,
    '--marquee-count': copies,
    '--marquee-fade': `min(${Number.isFinite(fade) ? fade : 0}px, 40%)`,
    ...style,
  } as CSSProperties

  return <div {...props} ref={wrapper} className={['forge-motion-marquee', className].filter(Boolean).join(' ')}
    role={props.role ?? (props['aria-label'] || props['aria-labelledby'] ? 'region' : undefined)}
    onBlur={event => {
      if (moving && !event.currentTarget.contains(event.relatedTarget)) {
        event.currentTarget.scrollLeft = 0
        event.currentTarget.scrollTop = 0
      }
      onBlur?.(event)
    }}
    data-vertical={vertical || undefined} data-static={!moving || undefined} data-paused={paused || undefined}
    data-pause-hover={pauseOnHover || undefined} data-fade={moving && Number.isFinite(fade) && fade > 0 || undefined} style={styles}>
    <div className={`forge-motion-marquee-track forge-motion-marquee-track--${direction}`} ref={track}>
      <div data-marquee-series="" ref={original}>
        {items.map((child, index) => <div data-marquee-item="" key={typeof child === 'object' && 'key' in child ? child.key : index}>{child}</div>)}
      </div>
      {Array.from({ length: copies - 1 }, (_, index) =>
        <div key={index} data-marquee-series="" data-marquee-copy="" aria-hidden="true" />)}
    </div>
  </div>
}
