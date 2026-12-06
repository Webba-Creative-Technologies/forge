import { forwardRef, type HTMLAttributes, type ReactNode, type RefCallback } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'
import '../styles/bubble.css'

export interface BubbleProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'muted' | 'tinted' | 'outline' | 'destructive' | null
  align?: 'start' | 'end'
}

export const Bubble = forwardRef<HTMLDivElement, BubbleProps>(function Bubble({ variant = 'default', align = 'start', ...props }, ref) {
  return <div {...props} ref={ref} data-forge-part="bubble" data-variant={variant} data-align={align} />
})

export interface BubbleContentProps extends HTMLAttributes<HTMLElement> {
  /** Spread the supplied attributes onto a semantic element, such as a link or a button. */
  render?: (props: HTMLAttributes<HTMLElement> & { ref: RefCallback<HTMLElement> }) => ReactNode
}

export const BubbleContent = forwardRef<HTMLElement, BubbleContentProps>(function BubbleContent({ render, ...props }, ref) {
  const { attach } = useForwardedElement(ref)
  const attributes = { ...props, 'data-forge-part': 'bubble-content', ref: attach }
  return render ? <>{render(attributes)}</> : <div {...attributes} />
})

export interface BubbleReactionsProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'bottom'
  align?: 'start' | 'end'
}

export const BubbleReactions = forwardRef<HTMLDivElement, BubbleReactionsProps>(function BubbleReactions({ side = 'bottom', align = 'end', ...props }, ref) {
  return <div {...props} ref={ref} data-forge-part="bubble-reactions" data-side={side} data-align={align} />
})

export const BubbleGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function BubbleGroup(props, ref) {
  return <div {...props} ref={ref} data-forge-part="bubble-group" />
})
