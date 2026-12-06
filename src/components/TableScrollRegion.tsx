import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

export function TableScrollRegion({ label, style, children }: {
  label: string
  style?: CSSProperties
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [overflowing, setOverflowing] = useState(false)

  useBrowserLayoutEffect(() => {
    const region = ref.current
    if (!region) return
    const update = () => setOverflowing(region.scrollWidth > region.clientWidth + 1)
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(region)
    if (region.firstElementChild) observer.observe(region.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} role={overflowing ? 'region' : undefined} aria-label={overflowing ? label : undefined}
      tabIndex={overflowing ? 0 : undefined} style={{ overflowX: 'auto', maxWidth: '100%', ...style }}>
      {children}
    </div>
  )
}
