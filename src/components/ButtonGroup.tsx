import { ReactNode, Children, cloneElement, forwardRef, isValidElement, ReactElement, type CSSProperties, type HTMLAttributes, type RefCallback } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'
import '../styles/button-group.css'
import type { ButtonProps } from './Button'

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  orientation?: 'horizontal' | 'vertical' | null
  size?: ButtonProps['size']
  variant?: ButtonProps['variant']
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function Group({
  children,
  orientation = 'horizontal',
  size,
  variant, style, ...props
}, ref) {
  const isVertical = orientation === 'vertical'
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<Record<string, unknown>>[]

  return (
    <div role="group" {...props} ref={ref} data-forge-part="button-group" data-orientation={orientation ?? 'horizontal'} style={{
      display: 'inline-flex',
      maxWidth: '100%',
      alignItems: isVertical ? 'stretch' : 'center',
      flexDirection: isVertical ? 'column' : 'row',
      ...(items.some(child => child.type === ButtonGroup) && { gap: 'var(--spacing-xs)' }),
      ...style
    }}>
      {items.map((child, index) => {
        if (child.type === ButtonGroup) return cloneElement(child, {
          size: child.props.size ?? size, variant: child.props.variant ?? variant
        })
        const overlayTrigger = isValidElement<Record<string, unknown>>(child.props.trigger)
          ? child.props.trigger
          : undefined
        const button = overlayTrigger ?? child
        const startRadius = index === 0 ? 'var(--radius-sm)' : 0
        const endRadius = index === items.length - 1 ? 'var(--radius-sm)' : 0
        const style: CSSProperties = {
          ...button.props.style as CSSProperties,
          borderStartStartRadius: startRadius,
          borderStartEndRadius: isVertical ? startRadius : endRadius,
          borderEndStartRadius: isVertical ? endRadius : startRadius,
          borderEndEndRadius: endRadius,
          ...(index < items.length - 1 && (isVertical ? { borderBlockEnd: 'none' } : { borderInlineEnd: 'none' })),
          ...(overlayTrigger && isVertical && { width: '100%' }),
        }

        const passOverrides = typeof button.type !== 'string' && button.type !== ButtonGroupSeparator && button.type !== ButtonGroupText
        const grouped = cloneElement(button, { ...(passOverrides && size && { size }), ...(passOverrides && variant && { variant }), style })
        // Overlay panels have independent borders. Only their triggers form the joined row.
        return overlayTrigger ? cloneElement(child, { trigger: grouped }) : grouped
      })}
    </div>
  )
})

export interface ButtonGroupSeparatorProps extends HTMLAttributes<HTMLSpanElement> {
  orientation?: 'horizontal' | 'vertical'
}

export const ButtonGroupSeparator = forwardRef<HTMLSpanElement, ButtonGroupSeparatorProps>(function ButtonGroupSeparator(
  { orientation = 'vertical', style, ...props }, ref
) {
  const vertical = orientation === 'vertical'
  return <span role="separator" {...props} ref={ref} aria-orientation={orientation} data-forge-part="button-group-separator"
    style={{ alignSelf: 'stretch', flexShrink: 0, width: vertical ? 1 : undefined, height: vertical ? undefined : 1,
      background: 'var(--border-color)', ...style }} />
})

export interface ButtonGroupTextProps extends HTMLAttributes<HTMLElement> {
  render?: (props: HTMLAttributes<HTMLElement> & { ref: RefCallback<HTMLElement> }) => ReactNode
}

export const ButtonGroupText = forwardRef<HTMLElement, ButtonGroupTextProps>(function ButtonGroupText(
  { render, ...props }, ref
) {
  const { attach } = useForwardedElement(ref)
  const attributes = { ...props, 'data-forge-part': 'button-group-text', ref: attach }
  return render ? <>{render(attributes)}</> : <div {...attributes} />
})
