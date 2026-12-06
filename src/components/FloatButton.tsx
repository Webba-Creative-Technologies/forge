import { forwardRef, useEffect, useId, useRef, useState, type AriaAttributes, type CSSProperties, type ReactNode } from 'react'
import { Add24Regular, ArrowUp24Regular, Dismiss24Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Button, ButtonSurface, type ButtonProps } from './Button'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { Tooltip } from './Tooltip'
import { TooltipContent, TooltipTrigger } from './TooltipParts'
import { useFloatButtonLayout } from './floatButtonLayout'

interface FloatButtonProps extends Pick<AriaAttributes, 'aria-label' | 'aria-expanded' | 'aria-controls'> {
  icon?: ReactNode
  /** Visible action text that extends the button to a pill. */
  label?: string
  onClick?: () => void
  tooltip?: string
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right' | 'top-left'
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary' | 'gradient'
  badge?: number | string
  disabled?: boolean
  inline?: boolean
  className?: string
  style?: CSSProperties
}

const placement = {
  'bottom-right': { bottom: 24, right: 24 },
  'bottom-left': { bottom: 24, left: 24 },
  'bottom-center': { bottom: 24, left: '50%', translate: '-50% 0' },
  'top-right': { top: 24, right: 24 },
  'top-left': { top: 24, left: 24 },
} satisfies Record<string, CSSProperties>

const sizes = {
  sm: { diameter: 40, iconScale: 0.85, padding: 14 },
  md: { diameter: 56, iconScale: 1, padding: 18 },
  lg: { diameter: 72, iconScale: 1.4, padding: 24 },
}

// The native button keeps its final hit area and focus outline while its painted surface slides.
const SlidingButton = forwardRef<HTMLButtonElement, ButtonProps>(function SlidingButton(props, ref) {
  return <ButtonSurface {...props} render={({ children, style, ...attributes }) => (
    <button ref={ref} {...attributes} style={{ ...style, padding: 0, border: 0, background: 'transparent', boxShadow: 'none' }}>
      <span data-forge-part="float-button-action-motion" style={{
        ...style, position: 'relative', pointerEvents: 'none',
      }}>{children}</span>
    </button>
  )} />
})

export function FloatButton({ icon = <Add24Regular />, position = 'bottom-right', size = 'md',
  variant = 'primary', inline = true, ...props }: FloatButtonProps) {
  return <FloatingAction {...props} icon={icon} position={position} size={size} variant={variant} inline={inline} />
}

function FloatingAction({
  icon, label, onClick, tooltip, 'aria-label': ariaLabel, 'aria-expanded': expanded, 'aria-controls': controls,
  position = 'bottom-right', size = 'md', variant = 'primary', badge, disabled, inline = true, className, style, sliding, tooltipPosition,
}: FloatButtonProps & { sliding?: boolean; tooltipPosition?: FloatButtonGroupProps['tooltipPosition'] }) {
  const reduced = useReducedMotion()
  const { diameter, iconScale, padding } = sizes[size]
  const Control = sliding ? SlidingButton : Button
  const button = (
    <Control
      type="button" className={className} disabled={disabled} onClick={onClick}
      variant={variant === 'gradient' ? 'primary' : variant} gradient={variant === 'gradient'}
      aria-label={ariaLabel ?? label ?? tooltip ?? 'Add'} aria-expanded={expanded} aria-controls={controls}
      style={{
        position: inline ? 'relative' : 'fixed',
        ...(!inline && placement[position]), zIndex: inline ? undefined : Z_INDEX.floating,
        width: label ? 'max-content' : diameter, minWidth: diameter, height: diameter,
        padding: label ? '0 ' + padding + 'px' : 0, borderRadius: 'var(--radius-full)',
        boxShadow: 'var(--shadow-fab)', flexShrink: 0,
        ...(reduced && { transition: 'none' }), ...style,
      }}
    >
      <span aria-hidden="true" style={{ display: 'flex', transform: 'scale(' + iconScale + ')' }}>{icon}</span>
      {label && <span>{label}</span>}
      {badge !== undefined && (
        <span aria-hidden="true" style={{
          position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, boxSizing: 'border-box',
          borderRadius: 'var(--radius-full)', backgroundColor: 'var(--danger-button-fill, #b91c1c)', color: 'white',
          fontSize: '0.6875rem', fontWeight: 600, display: 'grid', placeItems: 'center', padding: '0 5px',
        }}>{typeof badge === 'number' && badge > 99 ? '99+' : badge}</span>
      )}
    </Control>
  )

  if (!tooltip) return button
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side={tooltipPosition ?? (position.endsWith('left') ? 'right' : 'left')} sideOffset={8}>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

interface FloatButtonGroupProps {
  icon?: ReactNode
  closeIcon?: ReactNode
  actions: Array<{ icon: ReactNode; label: string; onClick: () => void }>
  position?: 'bottom-right' | 'bottom-left'
  variant?: 'primary' | 'secondary' | 'gradient'
  trigger?: 'click' | 'hover'
  /** Show action labels in the buttons or in tooltips on icon-only buttons. */
  actionDisplay?: 'labeled' | 'icon'
  /** Show tooltips for all actions or turn them off. Defaults to icon-only actions. */
  showTooltips?: boolean
  /** Preferred side of action tooltips. Tooltips can flip at the viewport edge. */
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'
  /** Preferred expansion direction. Actions move inward when a boundary is close. */
  direction?: 'up' | 'left' | 'right' | 'orbit'
  /** Slide each action into its position when the group opens. */
  motion?: 'slide' | 'none'
  inline?: boolean
  className?: string
  style?: CSSProperties
}

export function FloatButtonGroup({
  icon = <Add24Regular />, closeIcon = <Dismiss24Regular />, actions, position = 'bottom-right',
  variant = 'primary', trigger = 'click', actionDisplay = 'labeled', direction = 'up',
  motion = 'slide', showTooltips = actionDisplay === 'icon', tooltipPosition, inline = true, className, style,
}: FloatButtonGroupProps) {
  const group = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const lastOpening = useRef<HTMLDivElement | null>(null)
  const actionsId = useId()
  const [open, setOpen] = useState<'hover' | 'click' | null>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!actions.length) setOpen(null)
  }, [actions.length])
  useFloatButtonLayout(group, panel, Boolean(open), direction, position === 'bottom-right', actionDisplay, actions.length, inline)
  const isOpen = Boolean(open)
  useBrowserLayoutEffect(() => {
    const opening = panel.current
    if (!isOpen || !opening) {
      lastOpening.current = null
      return
    }
    if (lastOpening.current === opening) return
    lastOpening.current = opening
    if (reduced || motion !== 'slide' || !group.current) return
    const token = parseFloat(getComputedStyle(group.current).getPropertyValue('--motion-scale'))
    const scale = Number.isFinite(token) ? Math.min(2, Math.max(0, token)) : 1
    if (!scale) return
    const origin = group.current.getBoundingClientRect()
    const layers = opening.querySelectorAll<HTMLElement>('[data-forge-part="float-button-action-motion"]')
    const animations: Animation[] = []
    for (const layer of layers) {
      if (!layer.animate) continue
      const box = layer.getBoundingClientRect()
      const dx = origin.left + origin.width / 2 - box.left - box.width / 2
      const dy = origin.top + origin.height / 2 - box.top - box.height / 2
      const factor = Math.min(1, (16 * scale) / (Math.hypot(dx, dy) || 1))
      animations.push(layer.animate([
        { transform: 'translate(' + dx * factor + 'px, ' + dy * factor + 'px)', opacity: 0.3 },
        { transform: 'translate(0px, 0px)', opacity: 1 },
      ], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' }))
    }
    return () => animations.forEach(animation => animation.cancel())
  }, [isOpen, reduced, motion])

  function closeAndFocus() {
    group.current?.querySelector('button')?.focus({ preventScroll: true })
    setOpen(null)
  }

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setOpen(null)
    }
    // Keep the crossing between separated actions hoverable without adding a click-catching overlay.
    function move(event: PointerEvent) {
      if (open !== 'hover' || event.pointerType !== 'mouse' || !group.current) return
      if (event.target instanceof Node && group.current.contains(event.target)) return
      if (group.current.contains(document.activeElement)) return
      const rects = Array.from(group.current.querySelectorAll('button'), button => button.getBoundingClientRect())
      if (event.clientX < Math.min(...rects.map(rect => rect.left)) - 4
        || event.clientX > Math.max(...rects.map(rect => rect.right)) + 4
        || event.clientY < Math.min(...rects.map(rect => rect.top)) - 4
        || event.clientY > Math.max(...rects.map(rect => rect.bottom)) + 4) setOpen(null)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (group.current?.contains(document.activeElement)) {
        event.preventDefault()
        closeAndFocus()
      } else {
        setOpen(null)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('pointermove', move)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={group} className={className}
      onPointerEnter={event => {
        if (actions.length && trigger === 'hover' && event.pointerType === 'mouse') setOpen(value => value ?? 'hover')
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null)
      }}
      style={{
        position: inline ? 'relative' : 'fixed', display: 'inline-flex', width: 'fit-content',
        ...(!inline && placement[position]), zIndex: inline && !open ? undefined : Z_INDEX.floating, ...style,
      }}>
      <FloatButton icon={open ? closeIcon : icon} variant={variant} disabled={!actions.length}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        aria-expanded={Boolean(open)} aria-controls={open ? actionsId : undefined}
        onClick={() => setOpen(value => value ? null : 'click')} />
      {open && actions.length > 0 && (
        <div ref={panel} id={actionsId} role="group" aria-label="Quick actions" style={{
          position: 'absolute', left: 0, top: 0, display: 'flex', gap: 8,
        }}>
          {actions.map((action, index) => (
            <div key={index} style={{ position: 'absolute', width: 'max-content', flexShrink: 0, pointerEvents: 'auto' }}>
              <FloatingAction sliding icon={action.icon} label={actionDisplay === 'labeled' ? action.label : undefined}
                aria-label={action.label} tooltip={showTooltips ? action.label : undefined} tooltipPosition={tooltipPosition}
                size={actionDisplay === 'icon' ? 'md' : 'sm'} variant="secondary"
                onClick={() => { closeAndFocus(); action.onClick() }} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface BackToTopProps {
  threshold?: number
  smooth?: boolean
  position?: 'bottom-right' | 'bottom-left'
  /** Resolve the scrollable element. Omit to observe and scroll the window. */
  target?: () => HTMLElement | null
  className?: string
  style?: CSSProperties
}

export function BackToTop({
  threshold = 400, smooth = true, position = 'bottom-right', target, className, style,
}: BackToTopProps) {
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = target?.()
    const source = target ? element : window
    if (!source) {
      setVisible(false)
      return
    }
    function sync() {
      setVisible((element ? element.scrollTop : window.scrollY) > threshold)
    }
    sync()
    source.addEventListener('scroll', sync, { passive: true })
    return () => source.removeEventListener('scroll', sync)
  }, [target, threshold])

  if (!visible) return null
  return <FloatButton inline={false} variant="secondary" icon={<ArrowUp24Regular />} aria-label="Back to top"
    className={className} position={position} style={{ width: 48, minWidth: 48, height: 48, ...style }}
    onClick={() => {
      const source = target ? target() : window
      source?.scrollTo({ top: 0, behavior: smooth && !reduced ? 'smooth' : 'instant' })
    }} />
}
