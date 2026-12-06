import { forwardRef, type HTMLAttributes } from 'react'
import '../styles/empty.css'

export interface EmptyProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline' | 'background'
}
export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty({ variant = 'default', ...props }, ref) {
  return <div {...props} ref={ref} data-slot="empty" data-variant={variant} />
})
export const EmptyHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function EmptyHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="empty-header" />
})
export interface EmptyMediaProps extends HTMLAttributes<HTMLDivElement> { variant?: 'default' | 'icon' | null }
export const EmptyMedia = forwardRef<HTMLDivElement, EmptyMediaProps>(function EmptyMedia({ variant = 'default', ...props }, ref) {
  return <div {...props} ref={ref} data-slot="empty-icon" data-variant={variant} />
})
export interface EmptyTitleProps extends HTMLAttributes<HTMLHeadingElement> { level?: 1 | 2 | 3 | 4 | 5 | 6 }
export const EmptyTitle = forwardRef<HTMLHeadingElement, EmptyTitleProps>(function EmptyTitle({ level = 3, ...props }, ref) {
  const Tag = ('h' + level) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  return <Tag {...props} ref={ref} data-slot="empty-title" />
})
export const EmptyDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function EmptyDescription(props, ref) {
  return <p {...props} ref={ref} data-slot="empty-description" />
})
export interface EmptyContentProps extends HTMLAttributes<HTMLDivElement> { direction?: 'column' | 'row' }
export const EmptyContent = forwardRef<HTMLDivElement, EmptyContentProps>(function EmptyContent({ direction = 'column', ...props }, ref) {
  return <div {...props} ref={ref} data-slot="empty-content" data-direction={direction} />
})
