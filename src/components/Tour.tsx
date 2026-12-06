import { useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Dismiss16Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import { Card } from './Card'
import { useOptionalDirection } from './Direction'
import { Z_INDEX } from '../constants'
import { ModalLayerContext, useModalLayer } from '../hooks/useModalLayer'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { useReducedMotion } from '../hooks/useReducedMotion'
import '../styles/tour.css'

export { useTour } from './useTour'

type Side = 'top' | 'bottom' | 'left' | 'right'
export interface TourStep {
  /** A missing target displays the step in the center of the viewport. */
  target?: string | HTMLElement | null | (() => HTMLElement | null)
  title: string
  content: ReactNode
  placement?: Side | 'auto' | 'center'
  spotlightPadding?: number
  disableInteraction?: boolean
}

export interface TourProps {
  steps: readonly TourStep[]
  open: boolean
  onClose: () => void
  onComplete?: () => void
  /** @default 0 */
  startAt?: number
  /** Controlled zero-based step index. */
  current?: number
  onChange?: (index: number) => void
  /** @default true */
  showSkip?: boolean
  /** @default 'Next' */
  nextLabel?: string
  /** @default 'Previous' */
  previousLabel?: string
  /** @default 'Done' */
  doneLabel?: string
  /** @default 'Skip' */
  skipLabel?: string
  /** @default 'Close tour' */
  closeLabel?: string
}

type Labels = Pick<TourProps, 'showSkip' | 'nextLabel' | 'previousLabel' | 'doneLabel' | 'skipLabel' | 'closeLabel'>

export interface TourTooltipStaticProps extends Labels {
  title: string
  content: ReactNode
  currentStep?: number
  totalSteps?: number
  isLast?: boolean
  isFirst?: boolean
}

interface TourCardProps extends TourTooltipStaticProps {
  titleId?: string
  descriptionId?: string
  onNext?: () => void
  onPrevious?: () => void
  onDismiss?: () => void
  onStep?: (index: number) => void
}

function TourCard({
  title, content, currentStep = 0, totalSteps = 3, isFirst = currentStep === 0,
  isLast = currentStep === totalSteps - 1, titleId, descriptionId, showSkip = true,
  nextLabel = 'Next', previousLabel = 'Previous', doneLabel = 'Done', skipLabel = 'Skip', closeLabel = 'Close tour',
  onNext, onPrevious, onDismiss, onStep,
}: TourCardProps) {
  const footerDismiss = showSkip && !isLast
  return <Card variant="raised" padding="none" data-slot="tour-card" style={{ width: '100%' }}>
    <div data-slot="tour-header">
      <div>
        <span data-slot="tour-counter">Step {currentStep + 1} of {totalSteps}</span>
        <h3 id={titleId}>{title}</h3>
      </div>
      {!footerDismiss && <Button type="button" variant="ghost" size="icon-sm" aria-label={closeLabel}
        disabled={!onDismiss} onClick={onDismiss}><Dismiss16Regular aria-hidden="true" /></Button>}
    </div>
    <div id={descriptionId} data-slot="tour-description">{content}</div>
    {totalSteps > 1 && <div data-slot="tour-progress" role="group" aria-label="Tour progress">
      {Array.from({ length: totalSteps }, (_, index) => <button key={index} type="button"
        aria-label={`Go to step ${index + 1}`} aria-current={index === currentStep ? 'step' : undefined}
        disabled={!onStep} onClick={() => onStep?.(index)}><span /></button>)}
    </div>}
    <div data-slot="tour-footer">
      {footerDismiss && <Button type="button" size="sm" compact variant="secondary" disabled={!onDismiss} onClick={onDismiss}>{skipLabel}</Button>}
      {!isFirst && <Button type="button" size="sm" compact variant="secondary" disabled={!onPrevious} onClick={onPrevious}>{previousLabel}</Button>}
      <Button type="button" size="sm" compact variant="primary" disabled={!onNext} onClick={onNext}>{isLast ? doneLabel : nextLabel}</Button>
    </div>
  </Card>
}

export function TourTooltipStatic(props: TourTooltipStaticProps) {
  return <div data-slot="tour-sample"><TourCard {...props} /></div>
}

function resolveTarget(target: TourStep['target']) {
  if (typeof target === 'function') return target()
  if (typeof target !== 'string') return target ?? null
  try {
    return document.querySelector<HTMLElement>(target)
  } catch {
    // Invalid selectors use the same centered fallback as an unavailable element.
    return null
  }
}

type Bounds = { top: number; left: number; width: number; height: number }
const sides: Side[] = ['bottom', 'top', 'right', 'left']
const opposite: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const gap = 12
const margin = 12
const clamp = (value: number, lower: number, upper: number) => Math.max(lower, Math.min(upper, value))

function placeCard(spot: Bounds | null, preferred: TourStep['placement'], card: DOMRect, width: number, height: number) {
  if (!spot || preferred === 'center') return { top: (height - card.height) / 2, left: (width - card.width) / 2, side: 'center' }
  const right = spot.left + spot.width
  const bottom = spot.top + spot.height
  const room = {
    bottom: height - bottom - card.height,
    top: spot.top - card.height,
    right: width - right - card.width,
    left: spot.left - card.width,
  }
  const choices = !preferred || preferred === 'auto' ? sides : [preferred, opposite[preferred], ...sides]
  const side = choices.find(candidate => room[candidate] >= gap + margin)
    ?? choices.reduce((best, candidate) => room[candidate] > room[best] ? candidate : best)
  const left = side === 'left' ? spot.left - gap - card.width : side === 'right' ? right + gap : spot.left + (spot.width - card.width) / 2
  const top = side === 'top' ? spot.top - gap - card.height : side === 'bottom' ? bottom + gap : spot.top + (spot.height - card.height) / 2
  return { side, left: clamp(left, margin, width - margin - card.width), top: clamp(top, margin, height - margin - card.height) }
}

function useTourGeometry(step: TourStep, index: number, cardRef: RefObject<HTMLDivElement>) {
  const reduced = useReducedMotion()
  const revealed = useRef<{ index: number; element: HTMLElement }>()
  const [geometry, setGeometry] = useState<{
    target: HTMLElement | null; spot: Bounds | null; position: ReturnType<typeof placeCard>
  }>()
  useBrowserLayoutEffect(() => {
    const card = cardRef.current
    if (!card) return
    let tracked: HTMLElement | null = null
    let frame = 0
    const resize = new ResizeObserver(schedule)
    function update() {
      if (!card) return
      const resolved = resolveTarget(step.target)
      const target = resolved?.isConnected && resolved.getClientRects().length ? resolved : null
      if (tracked !== target) {
        if (tracked) resize.unobserve(tracked)
        if (target) resize.observe(target)
        tracked = target
      }
      if (target && (revealed.current?.index !== index || revealed.current.element !== target)) {
        revealed.current = { index, element: target }
        target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' })
      }
      const rect = target?.getBoundingClientRect()
      const padding = Math.max(0, step.spotlightPadding ?? 8)
      const spot = rect ? { top: rect.top - padding, left: rect.left - padding, width: rect.width + padding * 2, height: rect.height + padding * 2 } : null
      const position = placeCard(spot, step.placement, card.getBoundingClientRect(), document.documentElement.clientWidth, document.documentElement.clientHeight)
      setGeometry(old => old && old.target === target && old.spot?.left === spot?.left && old.spot?.top === spot?.top &&
        old.spot?.width === spot?.width && old.spot?.height === spot?.height && old.position.side === position.side &&
        old.position.top === position.top && old.position.left === position.left ? old : { target, spot, position })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; update() })
    }
    update()
    resize.observe(card)
    const changes = new MutationObserver(schedule)
    changes.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'id', 'hidden'] })
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      changes.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
    }
  }, [step.target, step.placement, step.spotlightPadding, index, cardRef, reduced])
  return geometry
}

export function Tour(props: TourProps) {
  if (!props.open || !props.steps.length || typeof document === 'undefined') return null
  return createPortal(<ActiveTour {...props} />, document.body)
}

function ActiveTour({ steps, onClose, onComplete, startAt = 0, current, onChange, ...labels }: TourProps) {
  const [local, setLocal] = useState(startAt)
  const requested = current ?? local
  const index = clamp(Number.isFinite(requested) ? Math.trunc(requested) : 0, 0, steps.length - 1)
  const step = steps[index]
  const cardRef = useRef<HTMLDivElement>(null)
  const geometry = useTourGeometry(step, index, cardRef)
  const external = !step.disableInteraction ? geometry?.target : null
  const layer = useModalLayer({ open: true, onClose, initialFocus: cardRef, external, panelZIndex: Z_INDEX.tour }, cardRef)
  const direction = useOptionalDirection()
  const titleId = useId()
  const descriptionId = useId()

  function go(next: number) {
    if (next === index) return
    if (current === undefined) setLocal(next)
    onChange?.(next)
  }
  function next() {
    if (index < steps.length - 1) go(index + 1)
    else { onComplete?.(); onClose() }
  }
  useBrowserLayoutEffect(() => { cardRef.current?.focus({ preventScroll: true }) }, [index])

  const spot = geometry?.spot
  const position = geometry?.position
  const shield: CSSProperties = spot
    ? { top: spot.top, left: spot.left, width: spot.width, height: spot.height }
    : { inset: 0 }
  // Only the target itself accepts pointer input, including when its parent is clickable.
  const padding = Math.max(0, step.spotlightPadding ?? 8)
  let mask = `M0 0 H${window.innerWidth} V${window.innerHeight} H0 Z`
  if (external && spot) {
    mask += ` M${spot.left + padding} ${spot.top + padding} h${spot.width - padding * 2} v${spot.height - padding * 2} H${spot.left + padding} Z`
  }
  return <ModalLayerContext.Provider value={layer.id}>
    <div ref={layer.boundaryRef} data-slot="tour" dir={direction} style={{ zIndex: `calc(${Z_INDEX.tour} + var(--forge-modal-layer-offset, 0))` }}>
      <div data-slot="tour-spotlight" aria-hidden="true" data-target={spot ? '' : undefined} style={shield} />
      <svg data-slot="tour-shield" aria-hidden="true" focusable="false" width="100%" height="100%">
        <path d={mask} fill="transparent" fillRule="evenodd" pointerEvents="fill" />
      </svg>
      <div ref={layer.attachDialog} data-slot="tour-panel" role="dialog" aria-modal={external ? undefined : true} tabIndex={-1}
        aria-labelledby={titleId} aria-describedby={descriptionId} data-side={position?.side}
        style={{ top: position?.top ?? '50%', left: position?.left ?? '50%' }}>
        <TourCard {...labels} title={step.title} content={step.content} titleId={titleId} descriptionId={descriptionId}
          currentStep={index} totalSteps={steps.length} onNext={next} onPrevious={() => go(index - 1)}
          onDismiss={onClose} onStep={go} />
      </div>
    </div>
  </ModalLayerContext.Provider>
}
