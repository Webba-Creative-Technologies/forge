import { ComposableTooltip, type ComposableTooltipProps } from './TooltipParts'
import { forwardRef, useId, type HTMLAttributes, type ReactNode, type ReactElement, type RefAttributes } from 'react'
import { Z_INDEX } from '../constants'
import { useHoverOverlay } from '../hooks/useHoverOverlay'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'

export interface TooltipProps extends Pick<HTMLAttributes<HTMLDivElement>, 'id' | 'className' | 'style'> {
  content: ReactNode
  children: ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  disabled?: boolean
  maxWidth?: number
  motion?: 'slide' | 'none'
}

const CompactTooltip = forwardRef<HTMLDivElement, TooltipProps>(function CompactTooltip({
  content, children, position = 'top', delay = 200, disabled = false, maxWidth, motion = 'slide', id: customId, className, style
}, ref) {
  const generatedId = useId()
  const id = customId ?? generatedId
  const { visible, triggerRef, panelRef, attachPanel, bind } = useHoverOverlay(delay, disabled, ref)
  const placement = useOverlayPosition(visible, triggerRef, panelRef, position, 'center', 9)

  useBrowserLayoutEffect(() => {
    const wrapper = triggerRef.current
    if (disabled || !wrapper) return
    const described = new Set<Element>()

    function addDescription(element: Element) {
      const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
      if (!ids.includes(id)) element.setAttribute('aria-describedby', [...ids, id].join(' '))
      described.add(element)
    }
    function describeTriggers() {
      if (!wrapper) return
      const triggers = wrapper.querySelectorAll('button, input, select, textarea, a[href], [tabindex], [contenteditable], [role="button"]')
      for (const trigger of triggers) addDescription(trigger)
    }
    function describeFocused(event: FocusEvent) {
      if (event.target instanceof Element) addDescription(event.target)
    }

    describeTriggers()
    wrapper.addEventListener('focusin', describeFocused)
    const observer = new MutationObserver(describeTriggers)
    observer.observe(wrapper, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-describedby'] })
    return () => {
      observer.disconnect()
      wrapper.removeEventListener('focusin', describeFocused)
      for (const element of described) {
        const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(value => value && value !== id)
        if (ids.length) element.setAttribute('aria-describedby', ids.join(' '))
        else element.removeAttribute('aria-describedby')
      }
    }
  }, [disabled, id, triggerRef])

  const horizontal = placement.side === 'left' || placement.side === 'right'
  const arrowEdge = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[placement.side]

  return (
    <>
      <div ref={triggerRef} {...bind} style={{ display: 'flex' }}>{children}</div>
      {!disabled && (
        <div
          ref={attachPanel}
          id={id}
          className={className}
          role="tooltip"
          hidden={!visible}
          data-slot={visible ? 'tooltip-content' : undefined}
          data-motion={motion}
          data-side={placement.ready ? placement.side : undefined}
          {...bind}
          style={{
            position: 'fixed', top: placement.top, left: placement.left,
            visibility: placement.ready ? undefined : 'hidden',
            zIndex: Z_INDEX.max,
            maxWidth: maxWidth ? `min(${maxWidth}px, calc(100vw - 16px))` : 'calc(100vw - 16px)',
            ...style
          }}
        >
          {content}
          <span aria-hidden="true" style={{ position: 'absolute', inset: -6, zIndex: -1 }} />
          <span aria-hidden="true" data-slot="tooltip-compact-arrow" style={{
            position: 'absolute', width: 8, height: 8,
            [arrowEdge]: -4, [horizontal ? 'top' : 'left']: placement.arrow - 4,
            backgroundColor: 'var(--bg-tertiary)', transform: 'rotate(45deg)', pointerEvents: 'none'
          }} />
        </div>
      )}
    </>
  )
})

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps | ComposableTooltipProps>(function Tooltip(props, ref) {
  return 'content' in props ? <CompactTooltip {...props} ref={ref} /> : <ComposableTooltip {...props} />
}) as {
  (props: TooltipProps & RefAttributes<HTMLDivElement>): ReactElement
  (props: ComposableTooltipProps): ReactElement
}

type InfoTooltipProps = Pick<TooltipProps, 'content' | 'position' | 'motion'>

export function InfoTooltip({ content, position = 'top', motion }: InfoTooltipProps) {
  return (
    <Tooltip content={content} position={position} motion={motion}>
      <span tabIndex={0} role="img" aria-label="More information" style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 16, height: 16,
        borderRadius: 'var(--radius-full)', backgroundColor: 'var(--bg-tertiary)',
        color: 'var(--text-muted)', fontSize: '0.6875rem', fontWeight: 600, cursor: 'help'
      }}>?</span>
    </Tooltip>
  )
}
