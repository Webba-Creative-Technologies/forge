import { cloneElement, forwardRef, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode, type RefCallback } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { useForwardedElement } from '../hooks/useForwardedElement'
import '../styles/marker.css'

export type MarkerVariant = 'default' | 'separator' | 'border'
export interface MarkerProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  variant?: MarkerVariant | null
  render?: ReactElement | ((props: HTMLAttributes<HTMLElement> & { ref: RefCallback<HTMLElement> }) => ReactNode)
}

export const MarkerIcon = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function MarkerIcon(props, ref) {
  return <span {...props} data-forge-part="marker-icon" aria-hidden="true" ref={ref} />
})
export interface MarkerContentProps extends HTMLAttributes<HTMLSpanElement> { shimmer?: boolean }
export const MarkerContent = forwardRef<HTMLSpanElement, MarkerContentProps>(function MarkerContent({ shimmer, ...props }, ref) {
  return <span data-forge-part="marker-content" data-shimmer={shimmer || undefined} {...props} ref={ref} />
})
export function markerChildren(children: ReactNode) {
  return typeof children === 'string' || typeof children === 'number' ? <MarkerContent>{children}</MarkerContent> : children
}
export const Marker = forwardRef<HTMLElement, MarkerProps>(function Marker({ children, variant = 'default', render, ...props }, ref) {
  const { attach } = useForwardedElement(ref)
  const attributes = { ...props, ref: attach, 'data-forge-part': 'marker', 'data-variant': variant }
  if (!render && attributes.role === undefined && (props['aria-label'] || props['aria-labelledby'])) attributes.role = 'group'
  if (isValidElement<{ children?: ReactNode; type?: string }>(render)) {
    const content = markerChildren(children === undefined ? render.props.children : children)
    const nativeButton = render.type === 'button' && !render.props.type
    return <Slot {...attributes}>{cloneElement(render, nativeButton ? { type: 'button' } : undefined, content)}</Slot>
  }
  const content = markerChildren(children)
  return typeof render === 'function' ? render({ ...attributes, children: content }) : <div {...attributes}>{content}</div>
})
