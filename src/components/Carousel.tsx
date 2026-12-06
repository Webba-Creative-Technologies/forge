import {
  createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState,
  type CSSProperties, type HTMLAttributes, type ReactNode,
} from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronDown20Regular, ChevronLeft20Regular, ChevronRight20Regular, ChevronUp20Regular, Pause16Filled, Play16Filled } from '@fluentui/react-icons'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Button, type ButtonProps } from './Button'
import { useOptionalDirection, type TextDirection } from './Direction'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import '../styles/carousel.css'

export type CarouselApi = NonNullable<ReturnType<typeof useEmblaCarousel>[1]>
export type CarouselOptions = NonNullable<Parameters<typeof useEmblaCarousel>[0]>
export type CarouselPlugins = NonNullable<Parameters<typeof useEmblaCarousel>[1]>

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  autoPlay?: boolean
  interval?: number
  showDots?: boolean
  showProgress?: boolean
  pauseOnHover?: boolean
  slidesToShow?: number
  gap?: number
  orientation?: 'horizontal' | 'vertical'
  /** Native Embla options, including snap alignment, looping, drag and responsive breakpoints. */
  opts?: CarouselOptions
  plugins?: CarouselPlugins
  setApi?: (api: CarouselApi) => void
}

interface CarouselContextValue {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  opts?: CarouselOptions
  plugins?: CarouselPlugins
  setApi?: CarouselProps['setApi']
  scrollPrev: () => void
  scrollNext: () => void
  api?: CarouselApi
  orientation: 'vertical' | 'horizontal'
  rtl: boolean
  canScrollPrev: boolean
  canScrollNext: boolean
  navigate: (next: boolean) => void
}

const CarouselContext = createContext<CarouselContextValue | null>(null)

/** Read navigation state or build controls inside a Carousel. */
export function useCarousel() {
  const context = useContext(CarouselContext)
  if (!context) throw new Error('Carousel parts require a Carousel parent.')
  return context
}

export const Carousel = forwardRef<HTMLDivElement, CarouselProps>(function Carousel({
  children, autoPlay = false, interval = 5000, showDots = false,
  showProgress = false, pauseOnHover = true, slidesToShow = 1, gap = 16,
  orientation, dir, opts, plugins, setApi, style, onKeyDown, onMouseEnter, onMouseLeave, onFocusCapture,
  ...props
}, ref) {
  const providerDirection = useOptionalDirection()
  const { element: root, attach } = useForwardedElement(ref)
  const [domDirection, setDomDirection] = useState<TextDirection>('ltr')
  const explicitDirection = dir === 'rtl' || dir === 'ltr' ? dir : opts?.direction ?? providerDirection
  useBrowserLayoutEffect(() => {
    const node = root.current
    if (!node || explicitDirection) return
    const read = () => setDomDirection(getComputedStyle(node).direction === 'rtl' ? 'rtl' : 'ltr')
    read()
    const observer = new MutationObserver(read)
    for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ['dir', 'class', 'style'] })
    }
    return () => observer.disconnect()
  }, [explicitDirection, root])
  const reduced = useReducedMotion()
  const axis = orientation ?? (opts?.axis === 'y' ? 'vertical' : 'horizontal')
  const direction = explicitDirection ?? domDirection
  const loop = opts?.loop ?? false
  const [viewport, api] = useEmblaCarousel({
    align: 'start', ...opts, loop, axis: axis === 'horizontal' ? 'x' : 'y', direction,
    ...(reduced && { duration: 0 }),
  }, plugins)
  const [position, setPosition] = useState({ selected: 0, count: 0, previous: false, next: false, axis, direction })
  const geometry = useRef({ axis, direction })
  useBrowserLayoutEffect(() => {
    const changed = geometry.current.axis !== position.axis || geometry.current.direction !== position.direction
    geometry.current = { axis: position.axis, direction: position.direction }
    // A media-query change may switch axes before React has laid out the new track.
    if (changed) api?.reInit()
  }, [api, position.axis, position.direction])
  const [playing, setPlaying] = useState(autoPlay)
  const [hovered, setHovered] = useState(false)
  useEffect(() => setPlaying(autoPlay), [autoPlay])
  useEffect(() => { if (api) setApi?.(api) }, [api, setApi])
  useEffect(() => {
    if (!api || !autoPlay) return
    const pause = () => setPlaying(false)
    api.on('pointerDown', pause)
    return () => { api.off('pointerDown', pause) }
  }, [api, autoPlay])
  useEffect(() => {
    if (!api) return
    const read = () => {
      const options = api.internalEngine().options
      setPosition({ selected: api.selectedScrollSnap(), count: api.scrollSnapList().length,
        axis: options.axis === 'y' ? 'vertical' : 'horizontal', direction: options.direction,
        previous: api.canScrollPrev(), next: api.canScrollNext() })
    }
    read()
    api.on('select', read).on('reInit', read)
    return () => { api.off('select', read).off('reInit', read) }
  }, [api])
  const navigate = useCallback((next: boolean) => {
    if (!api) return
    if (next && api.canScrollNext()) api.scrollNext(reduced)
    else if (!next && api.canScrollPrev()) api.scrollPrev(reduced)
  }, [api, reduced])
  const scrollPrev = useCallback(() => navigate(false), [navigate])
  const scrollNext = useCallback(() => navigate(true), [navigate])
  const multiple = position.count > 1
  const count = Number.isFinite(slidesToShow) ? Math.max(1, Math.floor(slidesToShow)) : 1
  const gapPixels = Number.isFinite(gap) ? Math.max(0, gap) : 16
  const slideStyle = { '--forge-slide-basis': `calc((100% - ${(count - 1) * gapPixels}px) / ${count})`, '--forge-slide-gap': gapPixels + 'px' } as CSSProperties
  return <CarouselContext.Provider value={{
    carouselRef: viewport, api, opts, plugins, setApi, orientation: position.axis, rtl: position.direction === 'rtl',
    canScrollPrev: position.previous, canScrollNext: position.next, scrollPrev, scrollNext, navigate,
  }}>
    <div role="region" aria-roledescription="carousel" tabIndex={0} {...props} ref={attach} dir={dir ?? explicitDirection}
      data-forge-part="carousel" data-orientation={position.axis} style={{ position: 'relative', minWidth: 0, ...slideStyle, ...style }}
      onMouseEnter={event => { setHovered(true); onMouseEnter?.(event) }}
      onMouseLeave={event => { setHovered(false); onMouseLeave?.(event) }}
      onFocusCapture={event => {
        onFocusCapture?.(event)
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && !event.target.closest('[data-carousel-play]')) setPlaying(false)
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        const target = event.target as HTMLElement
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey ||
          (target.isContentEditable || target.closest('input, select, textarea, [role="slider"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="radiogroup"], [role="tablist"], [role="menu"], [role="grid"], [role="tree"]')) || target.closest('[data-forge-part="carousel"]') !== event.currentTarget) return
        const previousKey = position.axis === 'vertical' ? 'ArrowUp' : position.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
        const nextKey = position.axis === 'vertical' ? 'ArrowDown' : position.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        if (event.key === previousKey || event.key === nextKey) { event.preventDefault(); navigate(event.key === nextKey) }
      }}>
      <div data-forge-part="carousel-stage" dir={position.direction} style={{
        display: showDots || autoPlay ? 'block' : 'contents', position: 'relative', minWidth: 0,
      }}>{children}</div>
      {autoPlay && !reduced && multiple && <PlaybackTimer key={position.selected} playing={playing && !(pauseOnHover && hovered)}
        interval={interval} progress={showProgress} advance={navigate} canAdvance={position.next} stop={setPlaying} />}
      {(showDots || autoPlay && !reduced) && multiple && <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, flexWrap: 'wrap', marginTop: 8 }}>
        {autoPlay && !reduced && <Button type="button" variant="secondary" size="icon-xs" data-carousel-play=""
          aria-label={playing ? 'Pause slides' : 'Play slides'} onClick={() => {
            if (!playing && !position.next) api?.scrollTo(0, true)
            setPlaying(!playing)
          }}>
          {playing ? <Pause16Filled /> : <Play16Filled />}
        </Button>}
        {showDots && Array.from({ length: position.count }, (_, index) =>
          <button key={index} type="button" aria-label={'Go to slide ' + (index + 1)} aria-current={index === position.selected || undefined}
            className="forge-carousel-dot" onClick={() => api?.scrollTo(index, reduced)}><span aria-hidden="true" /></button>)}
      </div>}
    </div>
  </CarouselContext.Provider>
})

function PlaybackTimer({ interval, progress, playing, advance, stop, canAdvance }: {
  interval: number; progress: boolean; playing: boolean; advance: (next: boolean) => void; stop: (playing: boolean) => void; canAdvance: boolean
}) {
  const bar = useRef<HTMLDivElement>(null)
  const elapsed = useRef(0)
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  useEffect(() => {
    if (!playing || !visible) return
    const duration = Number.isFinite(interval) && interval > 0 ? interval : 5000
    const started = performance.now()
    let frame = 0
    const update = () => {
      if (bar.current) bar.current.style.width = Math.min(100, 100 * (elapsed.current + performance.now() - started) / duration) + '%'
      frame = requestAnimationFrame(update)
    }
    if (progress) frame = requestAnimationFrame(update)
    const timer = window.setTimeout(() => { if (canAdvance) advance(true); else stop(false) }, Math.max(0, duration - elapsed.current))
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); elapsed.current += performance.now() - started }
  }, [playing, visible, interval, progress, advance, canAdvance, stop])
  return progress ? <div aria-hidden="true" style={{ position: 'absolute', inset: '0 0 auto', height: 3, pointerEvents: 'none' }}>
    <div ref={bar} style={{ height: '100%', width: 0, background: 'var(--text-primary)' }} />
  </div> : null
}

export const CarouselContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CarouselContent({ style, ...props }, ref) {
  const { carouselRef, orientation } = useCarousel()
  return <div ref={carouselRef} data-forge-part="carousel-viewport" style={{ overflow: 'hidden', minWidth: 0 }}>
    <div {...props} ref={ref} data-forge-part="carousel-content" data-orientation={orientation} style={style} />
  </div>
})

export const CarouselItem = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CarouselItem({ style, ...props }, ref) {
  return <div role="group" aria-roledescription="slide" {...props} ref={ref} data-forge-part="carousel-item"
    style={style} />
})

export function useCarouselArrow(next: boolean) {
  const context = useCarousel()
  const vertical = context.orientation === 'vertical'
  const Icon = vertical ? next ? ChevronDown20Regular : ChevronUp20Regular : next !== context.rtl ? ChevronRight20Regular : ChevronLeft20Regular
  const edge = '-2.75rem'
  const placement: CSSProperties = vertical
    ? { insetInlineStart: '50%', [next ? 'bottom' : 'top']: edge, transform: 'translateX(' + (context.rtl ? '50%' : '-50%') + ')' }
    : { top: '50%', [next ? 'insetInlineEnd' : 'insetInlineStart']: edge, transform: 'translateY(-50%)' }
  return { Icon, style: { position: 'absolute', ...placement } as CSSProperties, label: next ? 'Next slide' : 'Previous slide',
    disabled: !(next ? context.canScrollNext : context.canScrollPrev), scroll: next ? context.scrollNext : context.scrollPrev }
}

const CarouselArrow = forwardRef<HTMLButtonElement, CarouselArrowProps & { next: boolean }>(function CarouselArrow({
  next, children, disabled, style, onClick, ...props
}, ref) {
  const arrow = useCarouselArrow(next)
  return <Button ref={ref} type="button" size="icon-sm" variant="secondary" aria-label={arrow.label} {...props}
    disabled={disabled || arrow.disabled} onClick={event => {
      onClick?.(event)
      if (!event.defaultPrevented) arrow.scroll()
    }} style={{ ...arrow.style, ...style }}>{children ?? <arrow.Icon aria-hidden="true" />}</Button>
})

export interface CarouselArrowProps extends Omit<ButtonProps, 'children'> {
  children?: ReactNode
}
export const CarouselPrevious = forwardRef<HTMLButtonElement, CarouselArrowProps>(function CarouselPrevious(props, ref) {
  return <CarouselArrow {...props} next={false} ref={ref} />
})
export const CarouselNext = forwardRef<HTMLButtonElement, CarouselArrowProps>(function CarouselNext(props, ref) {
  return <CarouselArrow {...props} next ref={ref} />
})

// IMAGE CAROUSEL (specialized for images)
interface ImageCarouselProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  images: Array<{
    src: string
    alt?: string
    caption?: string
  }>
  aspectRatio?: string
  autoPlay?: boolean
  interval?: number
  showCaptions?: boolean
  showDots?: boolean
  showProgress?: boolean
  className?: string
  style?: React.CSSProperties
}

export function ImageCarousel({
  images,
  aspectRatio = '16 / 9',
  autoPlay = true,
  interval = 5000,
  showCaptions = true,
  showDots = true,
  showProgress = true,
  className,
  style,
  'aria-label': label = 'Images',
  ...dom
}: ImageCarouselProps) {
  return (
    <Carousel
      {...dom}
      aria-label={dom['aria-labelledby'] ? undefined : label}
      autoPlay={autoPlay}
      interval={interval}
      showProgress={showProgress && autoPlay}
      showDots={showDots}
      className={className}
      style={style}
    >
      <CarouselContent>
      {images.map((image, index) => (
        <CarouselItem key={index} aria-label={`${index + 1} of ${images.length}`} style={{ position: 'relative' }}>
          <img
            src={image.src}
            alt={image.alt || ''}
            style={{
              display: 'block',
              width: '100%',
              aspectRatio,
              objectFit: 'cover',
              borderRadius: 'var(--radius-md)'
            }}
          />
          {showCaptions && image.caption && (
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '2rem 1rem 1rem',
              background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
              color: 'white',
              fontSize: '0.875rem',
              borderRadius: '0 0 var(--radius-md) var(--radius-md)'
            }}>
              {image.caption}
            </div>
          )}
        </CarouselItem>
      ))}
      </CarouselContent>
      <CarouselPrevious style={{ insetInlineStart: 8 }} />
      <CarouselNext style={{ insetInlineEnd: 8 }} />
    </Carousel>
  )
}
