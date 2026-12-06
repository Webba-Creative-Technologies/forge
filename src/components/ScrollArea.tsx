import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties } from 'react'
import '../styles/scroll-area.css'

export interface ScrollAreaProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onScrollEnd'> {
  height?: number | string
  maxHeight?: number | string
  orientation?: 'vertical' | 'horizontal' | 'both'
  autoHide?: boolean
  scrollbarSize?: number
  /** Called at the end of the selected axis. A two-axis region uses its bottom edge. */
  onScrollEnd?: () => void
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({
  height, maxHeight, orientation = 'vertical', autoHide = true, scrollbarSize = 6,
  style, tabIndex = 0, role, onScroll, onScrollEnd, ...props
}, ref) {
  const [scrolling, setScrolling] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])
  return <div {...props} ref={ref} role={role ?? (props['aria-label'] || props['aria-labelledby'] ? 'region' : undefined)}
    tabIndex={tabIndex} data-forge-part="scroll-area-native" data-auto-hide={autoHide} data-scrolling={scrolling}
    style={{
      height, maxHeight, '--forge-scrollbar-size': Math.max(0, scrollbarSize) + 'px',
      overflowX: orientation === 'vertical' ? 'hidden' : 'auto',
      overflowY: orientation === 'horizontal' ? 'hidden' : 'auto', ...style
    } as CSSProperties}
    onScroll={event => {
      onScroll?.(event)
      if (autoHide) {
        setScrolling(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setScrolling(false), 800)
      }
      const node = event.currentTarget
      const remaining = orientation === 'horizontal'
        ? node.scrollWidth - Math.abs(node.scrollLeft) - node.clientWidth
        : node.scrollHeight - node.scrollTop - node.clientHeight
      if (remaining <= 2) onScrollEnd?.()
    }} />
})
