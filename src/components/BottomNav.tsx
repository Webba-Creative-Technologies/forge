import { forwardRef, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import {
  Heart20Regular, Home20Regular, Settings20Regular,
} from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { Button } from './Button'
import type { NavbarItem } from './Navbar'
import '../styles/bottom-nav.css'

export interface BottomNavItem extends NavbarItem {
  /** Replaces the destination icon while the item is current. */
  activeIcon?: ReactNode
}

export interface BottomNavCenterAction {
  /** Accessible name of the icon button. */
  label: string
  icon: ReactNode
  onClick: () => void
}

export interface BottomNavProps extends Omit<HTMLAttributes<HTMLElement>, 'defaultValue'> {
  /** The first five destinations are displayed, independently of the center action. */
  items?: readonly BottomNavItem[]
  /** Controlled current destination. */
  value?: string
  /** Initial uncontrolled destination. Defaults to home when present, otherwise the first item. */
  defaultValue?: string
  onNavigate?: (id: string) => void
  /** Edge-to-edge bar or inset surface. @default 'floating' */
  variant?: 'fixed' | 'floating'
  /** Fixed bars default to the viewport. Floating bars default to the containing layout. */
  position?: 'inline' | 'viewport'
  /** Bottom inset. Auto uses the device safe area. Numbers reserve CSS pixels. Defaults to auto in the viewport and none inline. */
  safeArea?: 'auto' | 'none' | number
  /** Dot is the fixed default and pill the floating default. */
  activeIndicator?: 'dot' | 'pill' | 'line' | 'icon'
  /** Independent action in the middle of the bar. Leaves the current destination selected. */
  centerAction?: BottomNavCenterAction
  /** Place the center button in the bar, above its edge, or in a curved cutout. @default 'inline' */
  centerActionVariant?: 'inline' | 'raised' | 'notched'
}

const defaultDestinations: BottomNavItem[] = [
  { id: 'home', label: 'Home', icon: <Home20Regular /> },
  { id: 'favorites', label: 'Favorites', icon: <Heart20Regular /> },
  { id: 'settings', label: 'Settings', icon: <Settings20Regular /> },
]

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav({
  items = defaultDestinations, value, defaultValue, onNavigate, variant = 'floating',
  position = variant === 'fixed' ? 'viewport' : 'inline', safeArea = position === 'viewport' ? 'auto' : 'none',
  activeIndicator = variant === 'fixed' ? 'dot' : 'pill', centerAction, centerActionVariant = 'inline', style, ...dom
}, ref) {
  const [selected, setSelected] = useState(defaultValue)
  const id = useId()
  const layoutRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const surfaceRef = useRef<HTMLSpanElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const destinations = items.slice(0, 5)
  const fallback = destinations.find(item => item.id === 'home') ?? destinations[0]
  const active = value ?? (destinations.some(item => item.id === selected) ? selected : fallback?.id)
  const split = Math.floor(destinations.length / 2)
  const inset = safeArea === 'auto' ? 'env(safe-area-inset-bottom, 0px)'
    : typeof safeArea === 'number' && Number.isFinite(safeArea) ? Math.max(0, safeArea) + 'px' : '0px'

  useBrowserLayoutEffect(() => {
    const layout = layoutRef.current
    const indicator = indicatorRef.current
    if (!layout || !indicator) return
    const target = layout.querySelector<HTMLElement>('[aria-current="page"]')
    if (!target) { indicator.hidden = true; return }
    function measure() {
      if (!layout || !indicator || !target) return
      // Layout coordinates stay stable inside transformed previews. Logical insets mirror the motion in RTL.
      const start = getComputedStyle(layout).direction === 'rtl'
        ? layout.clientWidth - target.offsetLeft - target.offsetWidth : target.offsetLeft
      Object.assign(indicator.style, {
        insetInlineStart: start + 'px', top: target.offsetTop + 'px', width: target.offsetWidth + 'px', height: target.offsetHeight + 'px',
      })
      indicator.hidden = false
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(layout)
    observer.observe(target)
    return () => observer.disconnect()
  }, [active, activeIndicator, variant, centerAction, items])

  useBrowserLayoutEffect(() => {
    const surface = surfaceRef.current
    const layout = layoutRef.current
    const action = actionRef.current
    if (!surface || !layout || !action || centerActionVariant !== 'notched') return
    function alignCutout() {
      if (surface && layout && action) {
        const center = layout.offsetLeft + action.offsetLeft + action.offsetWidth / 2
        surface.style.setProperty('--notch-center', center + 'px')
      }
    }
    alignCutout()
    const observer = new ResizeObserver(alignCutout)
    observer.observe(surface)
    observer.observe(layout)
    // Logical direction may change without changing the bar's width. Observe
    // the local direction providers so uneven groups keep the notch aligned.
    const direction = new MutationObserver(alignCutout)
    for (let ancestor: HTMLElement | null = layout; ancestor; ancestor = ancestor.parentElement) {
      direction.observe(ancestor, { attributes: true, attributeFilter: ['dir'] })
    }
    return () => { observer.disconnect(); direction.disconnect() }
  }, [centerActionVariant, centerAction, items, position, variant])

  function activate(event: MouseEvent<HTMLElement>, item: BottomNavItem) {
    if (event.defaultPrevented || event.button !== 0) return
    if (item.href !== undefined && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return
    if (item.href !== undefined && (onNavigate || item.onClick)) event.preventDefault()
    if (value === undefined) setSelected(item.id)
    if (item.onClick) item.onClick()
    else onNavigate?.(item.id)
  }

  function destination(item: BottomNavItem) {
    const current = item.id === active
    const icon = current ? item.activeIcon ?? item.icon : item.icon
    const badge = item.badge
    const hasBadge = badge !== undefined && badge !== 0 && badge !== ''
    const badgeId = id + '-badge-' + destinations.indexOf(item)
    const Trigger = item.href === undefined ? 'button' : 'a'
    return <Trigger key={item.id} href={item.href} type={item.href === undefined ? 'button' : undefined}
      data-slot="bottom-nav-item" aria-current={current ? 'page' : undefined}
      aria-label={item.label} aria-describedby={hasBadge ? badgeId : undefined}
      onClick={event => activate(event, item)}>
      {(icon || hasBadge) && <span data-slot="bottom-nav-icon">
        <span aria-hidden="true">{icon}</span>
        {hasBadge && <span id={badgeId} data-slot="bottom-nav-badge">
          {typeof badge === 'number' && badge > 99 ? '99+' : badge}
        </span>}
      </span>}
      <span data-slot="bottom-nav-label">{item.label}</span>
    </Trigger>
  }

  return <nav aria-label="Bottom navigation" {...dom} ref={ref} data-slot="bottom-nav"
    data-variant={variant} data-position={position} data-indicator={activeIndicator}
    data-center-action-variant={centerAction ? centerActionVariant : undefined}
    style={{ '--bottom-nav-inset': inset, ...(position === 'viewport' && { zIndex: Z_INDEX.sticky }), ...style } as CSSProperties}>
    {centerAction && <span ref={surfaceRef} data-slot="bottom-nav-surface" aria-hidden="true" />}
    <div ref={layoutRef} data-slot="bottom-nav-layout" data-center-action={centerAction ? '' : undefined}>
      {activeIndicator === 'pill' && <span ref={indicatorRef} aria-hidden="true" data-slot="bottom-nav-indicator" />}
      {centerAction ? <>
      <div data-slot="bottom-nav-group">{destinations.slice(0, split).map(destination)}</div>
      <Button ref={actionRef} type="button" size="icon-lg" variant="primary" data-slot="bottom-nav-action" aria-label={centerAction.label}
        icon={centerAction.icon} onClick={centerAction.onClick}
        style={{ width: 56, height: 56, borderRadius: '50%', justifySelf: 'center', boxShadow: 'none' }} />
      <div data-slot="bottom-nav-group">{destinations.slice(split).map(destination)}</div>
      </> : destinations.map(destination)}
    </div>
  </nav>
})
