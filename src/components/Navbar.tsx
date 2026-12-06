import type { CSSProperties } from 'react'
import { SearchInput } from './Input'
import '../styles/navbar.css'
import { WebbaLogo } from './WebbaLogo'
import { ReactNode, type KeyboardEvent, type RefObject, useState, useRef, useEffect, useLayoutEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { Navigation20Regular, Dismiss20Regular, Search20Regular, ChevronDown16Regular, ChevronDown20Regular } from '@fluentui/react-icons'
import { Button, type ControlSize } from './Button'
import { useNavigation, type NavItem as SidebarNavItem, type NavSection as SidebarNavSection } from '../hooks/useNavigation'
import { Z_INDEX, SHADOWS } from '../constants'
import { useForge } from './ForgeProvider'
import { useInteractionState } from '../hooks/useInteractionState'
import { ModalLayerContext, useModalLayer, useModalPortal } from '../hooks/useModalLayer'

// TYPES
export interface NavDropdownItem {
  id: string
  label: string
  /** Optional subtitle rendered under the label (2-line item). */
  description?: string
  icon?: ReactNode
  /** Background color or CSS gradient for the icon container (creates a rounded icon pill). */
  iconBackground?: string
  shortcut?: string
  /** If provided, renders the item as an anchor tag instead of a button. */
  href?: string
  /** Small badge label on the right (e.g. "New", "Beta", a count). */
  badge?: string | number
  onClick?: () => void
  disabled?: boolean
  destructive?: boolean
  divider?: boolean
}

/** One column in a mega-menu. */
export interface NavMegaColumn {
  id: string
  title?: string
  items: NavDropdownItem[]
}

/** Featured card rendered on the right side of a mega-menu. */
export interface NavMegaFeatured {
  title: string
  description?: string
  /** An image, SVG, gradient div, or any ReactNode rendered in the card header. */
  image?: ReactNode
  href?: string
  onClick?: () => void
  /** Optional call-to-action label (e.g. "Read more →"). */
  cta?: string
}

export interface NavMegaMenu {
  columns: NavMegaColumn[]
  featured?: NavMegaFeatured
  /** Optional footer bar at the bottom of the mega panel. */
  footer?: ReactNode
  /**
   * Width strategy for the mega panel.
   * - `auto` (default): fits content, min 480px, max 800px, aligned to trigger.
   * - `container`: aligned to the navbar container width.
   * - `viewport`: full viewport width.
   * - `number`: explicit pixel width.
   */
  width?: 'auto' | 'container' | 'viewport' | number
}

export interface NavbarItem {
  id: string
  label: string
  href?: string
  onClick?: () => void
  icon?: ReactNode
  badge?: number | string
  /** Simple dropdown; vertical list of items. */
  dropdownItems?: NavDropdownItem[]
  /** Mega-menu; multi-column layout with optional featured card and footer. Takes precedence over `dropdownItems` if both are set. */
  mega?: NavMegaMenu
  children?: ReactNode
}

// Active color (same as sidebar)
const ACTIVE_COLOR = 'var(--active-color, #BF8DFF)'
const focusableSelector = 'a[href], button, input, select, textarea, summary, [tabindex]'

function navigationStops(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>(focusableSelector)).filter(element =>
    element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert], [hidden]') &&
    element.getClientRects().length > 0 && element.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible'
  )
}

function NavbarPortal({ anchor, children }: { anchor: HTMLElement | null; children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const host = scope.current
    const provider = anchor?.closest<HTMLElement>('[data-forge-provider]')
    if (!host || !anchor || !provider) return
    // Portals escape clipping ancestors but still belong to the triggering header's theme.
    for (const token of Array.from(provider.style)) {
      if (token.startsWith('--')) host.style.setProperty(token, provider.style.getPropertyValue(token))
    }
    const style = getComputedStyle(anchor)
    host.style.fontFamily = style.fontFamily
    host.style.colorScheme = style.colorScheme
    host.dir = style.direction
    host.dataset.forgeReduceMotion = provider.dataset.forgeReduceMotion
  })
  return anchor ? createPortal(<div ref={scope} style={{ display: 'contents' }}>{children}</div>, anchor.ownerDocument.body) : null
}

// DROPDOWN MENU ITEM (for navbar dropdowns)
function NavDropdownMenuItem({
  item,
  onSelect
}: {
  item: NavDropdownItem
  onSelect: () => void
}) {
  const { hovered, pressed, bind } = useInteractionState({ enabled: !item.disabled })

  if (item.divider) {
    return <div style={{
      height: 1,
      backgroundColor: 'var(--border-color)',
      margin: '4px 0'
    }} aria-hidden="true" />
  }

  const hasDescription = !!item.description
  const Tag = item.href && !item.disabled ? 'a' : 'button'

  const handleActivate = () => {
    if (item.disabled) return
    item.onClick?.()
    onSelect()
  }

  const iconEl = item.icon && (
    <span aria-hidden="true" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: item.iconBackground ? (hasDescription ? 36 : 28) : undefined,
      height: item.iconBackground ? (hasDescription ? 36 : 28) : undefined,
      borderRadius: item.iconBackground ? 'var(--radius-sm)' : undefined,
      background: item.iconBackground,
      color: item.iconBackground ? 'white' : undefined,
      transition: 'transform 0.15s ease',
      transform: hovered && !item.disabled ? 'scale(1.08)' : 'scale(1)',
      marginTop: hasDescription ? 2 : 0
    }}>
      {item.icon}
    </span>
  )

  const commonStyle = {
    display: 'flex',
    alignItems: hasDescription ? 'flex-start' : 'center',
    gap: hasDescription ? '0.625rem' : '0.5rem',
    width: '100%',
    padding: hasDescription ? '0.5rem 0.75rem' : '0.5rem 0.75rem',
    backgroundColor: hovered && !item.disabled
      ? item.destructive
        ? 'rgba(239, 68, 68, 0.1)'
        : 'var(--bg-tertiary)'
      : 'transparent',
    color: item.destructive ? 'var(--color-error)' : 'var(--text-primary)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    cursor: item.disabled ? 'not-allowed' : 'pointer',
    fontSize: '0.875rem',
    textAlign: 'left' as const,
    textDecoration: 'none' as const,
    opacity: item.disabled ? 0.5 : 1,
    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: pressed && !item.disabled ? 'scale(0.98)' : 'scale(1)'
  }

  const content = (
    <>
      {iconEl}
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          fontWeight: hasDescription ? 500 : 400,
          color: item.destructive ? 'var(--color-error)' : 'var(--text-primary)'
        }}>
          {item.label}
          {item.badge !== undefined && item.badge !== '' && (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.0625rem 0.375rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-hover)',
              color: 'var(--text-secondary)',
              fontSize: '0.625rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.02em'
            }}>{item.badge}</span>
          )}
        </span>
        {hasDescription && (
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            lineHeight: 1.35,
            marginTop: 2
          }}>{item.description}</span>
        )}
      </span>
      {item.shortcut && (
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0, alignSelf: 'center' }}>{item.shortcut}</span>
      )}
    </>
  )

  if (Tag === 'a') {
    return (
      <a
        href={item.href}
        tabIndex={0}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          if (item.onClick) {
            e.preventDefault()
            handleActivate()
          } else {
            onSelect()
          }
        }}
        {...bind}
        style={commonStyle}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={item.disabled}
      onClick={handleActivate}
      {...bind}
      style={commonStyle}
    >
      {content}
    </button>
  )
}

// MEGA MENU; featured card
function NavMegaFeaturedCard({ featured, onSelect }: { featured: NavMegaFeatured; onSelect: () => void }) {
  const { hovered, bind } = useInteractionState()
  const isLink = !!featured.href

  const handleClick = (e: React.MouseEvent) => {
    if (isLink && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
    if (featured.onClick) {
      e.preventDefault()
      featured.onClick()
    }
    onSelect()
  }

  const commonStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    width: '100%',
    alignSelf: 'stretch',
    padding: '0.875rem',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    backgroundColor: hovered ? 'var(--bg-tertiary)' : 'transparent',
    color: 'var(--text-primary)',
    textAlign: 'left',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease'
  }

  const content = (
    <>
      {featured.image && (
        <div style={{
          width: '100%',
          aspectRatio: '16 / 9',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '0.125rem'
        }}>
          {featured.image}
        </div>
      )}
      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{featured.title}</div>
      {featured.description && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
          {featured.description}
        </div>
      )}
      {featured.cta && (
        <div style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          color: ACTIVE_COLOR,
          marginTop: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem'
        }}>
          {featured.cta}
        </div>
      )}
    </>
  )

  if (isLink) {
    return (
      <a
        href={featured.href}
        tabIndex={0}
        onClick={handleClick}
        {...bind}
        style={commonStyle}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      {...bind}
      style={commonStyle}
    >
      {content}
    </button>
  )
}

function MegaFooter({ children, onNavigate, style }: { children: ReactNode; onNavigate: () => void; style: CSSProperties }) {
  return <div style={style} onClick={event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (link && event.currentTarget.contains(link)) onNavigate()
  }}>{children}</div>
}

// MEGA MENU; panel
interface NavMegaPanelProps {
  mega: NavMegaMenu
  id: string
  panelRef: RefObject<HTMLDivElement>
  isOpen: boolean
  onClose: () => void
  onItemSelect: () => void
  triggerEl: HTMLElement | null
  onPanelMouseEnter: () => void
  onPanelMouseLeave: () => void
}

function useNavbarPanelPosition(open: boolean, trigger: HTMLElement | null, panelRef: RefObject<HTMLDivElement>, width?: NavMegaMenu['width']) {
  const [position, setPosition] = useState<CSSProperties>({ position: 'fixed' })
  useLayoutEffect(() => {
    const panel = panelRef.current
    const win = trigger?.ownerDocument.defaultView
    if (!open || !trigger || !panel || !win) return
    const nav = trigger.closest('nav')
    function update() {
      if (!trigger || !panel || !win) return
      const root = trigger.ownerDocument.documentElement
      const triggerRect = trigger.getBoundingClientRect()
      const navRect = nav?.getBoundingClientRect() ?? triggerRect
      const anchor = width === undefined ? triggerRect : navRect
      const gutter = 8
      const gap = 4
      const availableBelow = Math.max(0, root.clientHeight - anchor.bottom - gap - gutter)
      const availableAbove = Math.max(0, anchor.top - gap - gutter)
      // scrollHeight keeps the preferred side stable after a tall panel has been constrained.
      const above = panel.scrollHeight > availableBelow && availableAbove > availableBelow
      const maxHeight = above ? availableAbove : availableBelow
      const desiredWidth = width === 'viewport' ? root.clientWidth
        : width === 'container' ? navRect.width : typeof width === 'number' ? width : undefined
      const maxWidth = root.clientWidth - (width === 'viewport' ? 0 : 2 * gutter)
      const actualWidth = Math.min(desiredWidth ?? panel.offsetWidth, maxWidth)
      const centered = triggerRect.left + (triggerRect.width - actualWidth) / 2
      const logicalStart = getComputedStyle(trigger).direction === 'rtl' ? triggerRect.right - actualWidth : triggerRect.left
      const idealLeft = width === 'container' ? navRect.left : width === undefined ? logicalStart : centered
      const left = width === 'viewport' ? 0 : Math.max(gutter, Math.min(idealLeft, root.clientWidth - actualWidth - gutter))
      setPosition({
        position: 'fixed', left, width: desiredWidth === undefined ? undefined : actualWidth,
        top: above ? undefined : anchor.bottom + gap,
        bottom: above ? root.clientHeight - anchor.top + gap : undefined,
        maxHeight, overflowY: 'auto', boxSizing: 'border-box',
        visibility: anchor.bottom <= 0 || anchor.top >= root.clientHeight ? 'hidden' : undefined,
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(panel)
    observer.observe(trigger)
    if (nav) observer.observe(nav)
    win.addEventListener('scroll', update, true)
    win.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      win.removeEventListener('scroll', update, true)
      win.removeEventListener('resize', update)
    }
  }, [open, trigger, panelRef, width])
  return position
}

function NavMegaPanel({ mega, id, panelRef, isOpen, onClose, onItemSelect, triggerEl, onPanelMouseEnter, onPanelMouseLeave }: NavMegaPanelProps) {
  useModalPortal(isOpen, panelRef, onClose)
  const width = mega.width ?? 'auto'
  const position = useNavbarPanelPosition(isOpen, triggerEl, panelRef, width)

  if (!isOpen) return null
  if (typeof document === 'undefined') return null

  const hasFeatured = !!mega.featured
  const columnCount = mega.columns.length
  const gridTemplate = hasFeatured
    ? `repeat(${columnCount}, minmax(0, 1fr)) minmax(0, 1.1fr)`
    : `repeat(${columnCount}, minmax(0, 1fr))`

  return <NavbarPortal anchor={triggerEl}>
    <div
      ref={panelRef}
      id={id}
      data-nav-mega-panel
      onMouseEnter={onPanelMouseEnter}
      onMouseLeave={onPanelMouseLeave}
      style={{
        ...position,
        minWidth: width === 'auto' ? `min(${hasFeatured ? 600 : 480}px, calc(100vw - 16px))` : undefined,
        maxWidth: width === 'auto' ? 'min(880px, calc(100vw - 16px))' : undefined,
        backgroundColor: 'var(--bg-dropdown)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-dropdown)',
        border: '1px solid var(--border-subtle)',
        zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.dropdown})`,
        animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)',
        overflowX: 'hidden'
      }}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: gridTemplate,
        gap: '1.25rem',
        padding: '1.25rem'
      }}>
        {mega.columns.map(col => (
          <div key={col.id} style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {col.title && (
              <div style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--text-muted)',
                padding: '0 0.75rem',
                marginBottom: '0.375rem'
              }}>{col.title}</div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {col.items.map(it => (
                <NavDropdownMenuItem
                  key={it.id}
                  item={it}
                  onSelect={onItemSelect}
                />
              ))}
            </div>
          </div>
        ))}
        {hasFeatured && mega.featured && (
          <div style={{
            borderLeft: '1px solid var(--border-subtle)',
            paddingLeft: '1.25rem',
            display: 'flex',
            minWidth: 0
          }}>
            <NavMegaFeaturedCard featured={mega.featured} onSelect={onItemSelect} />
          </div>
        )}
      </div>
      {mega.footer && (
        <MegaFooter onNavigate={onItemSelect} style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '0.75rem 1.25rem',
          backgroundColor: 'var(--bg-secondary)'
        }}>
          {mega.footer}
        </MegaFooter>
      )}
    </div>
  </NavbarPortal>
}

// NAVBAR ITEM COMPONENT (button or dropdown on hover)
interface NavItemProps {
  item: NavbarItem
  isActive: boolean
  onClick: () => void
  hasNavigateHandler: boolean
  buttonRef?: (el: HTMLElement | null) => void
  padding?: string
  fontSize?: string
  hoverEffect?: NavbarHoverEffect
}

function NavItem({ item, isActive, onClick, hasNavigateHandler, buttonRef, padding, fontSize, hoverEffect = 'pill' }: NavItemProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [openMode, setOpenMode] = useState<'hover' | 'activation' | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const localButtonRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const pointerInPanel = useRef(false)
  const pendingFocus = useRef<'first' | 'last' | null>(null)
  const panelId = useId()
  const hasMega = !!item.mega
  const hasSimpleDropdown = !hasMega && !!item.dropdownItems && item.dropdownItems.length > 0
  const hasExpandable = hasMega || hasSimpleDropdown
  const dropdownOpen = openMode !== null
  const href = hasExpandable ? undefined : item.href
  const Trigger = href ? 'a' : 'button'

  useEffect(() => {
    if (!dropdownOpen) return
    const document = containerRef.current?.ownerDocument
    if (!document) return
    const handleClickOutside = (event: PointerEvent) => {
      const target = event.target as Node
      pointerInPanel.current = panelRef.current?.contains(target) ?? false
      if (containerRef.current && containerRef.current.contains(target)) return
      if (pointerInPanel.current) return
      setOpenMode(null)
      setIsHovered(false)
    }
    const dismissHover = (event: globalThis.KeyboardEvent) => {
      if (!event.defaultPrevented && event.key === 'Escape' && openMode === 'hover') {
        setOpenMode(null)
        setIsHovered(false)
      }
    }
    const releasePointer = () => { pointerInPanel.current = false }
    document.addEventListener('pointerdown', handleClickOutside, true)
    document.addEventListener('pointerup', releasePointer, true)
    document.addEventListener('pointercancel', releasePointer, true)
    document.addEventListener('keydown', dismissHover)
    return () => {
      releasePointer()
      document.removeEventListener('pointerdown', handleClickOutside, true)
      document.removeEventListener('pointerup', releasePointer, true)
      document.removeEventListener('pointercancel', releasePointer, true)
      document.removeEventListener('keydown', dismissHover)
    }
  }, [dropdownOpen, openMode])

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    cancelClose()
    closeTimerRef.current = window.setTimeout(() => {
      const active = containerRef.current?.ownerDocument.activeElement
      if (!panelRef.current?.contains(active ?? null)) {
        setOpenMode(mode => mode === 'hover' ? null : mode)
      }
      setIsHovered(false)
      closeTimerRef.current = null
    }, 180)
  }

  useEffect(() => () => cancelClose(), [])

  const handleMouseEnter = () => {
    cancelClose()
    setIsHovered(true)
    if (hasExpandable) setOpenMode(mode => mode ?? 'hover')
  }

  const handleMouseLeave = () => {
    setIsPressed(false)
    if (hasExpandable) {
      scheduleClose()
    } else {
      setIsHovered(false)
    }
  }

  const handleClick = (event: React.MouseEvent) => {
    if (hasExpandable) {
      const keyboardActivation = event.detail === 0
      setOpenMode(mode => mode === 'activation' || (mode === 'hover' && keyboardActivation) ? null : 'activation')
      return
    }
    if (href && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return
    if (href && (item.onClick || hasNavigateHandler)) event.preventDefault()
    onClick()
  }

  const closeAndFocusTrigger = () => {
    cancelClose()
    setOpenMode(null)
    setIsHovered(false)
    localButtonRef.current?.focus({ preventScroll: true })
  }

  useModalPortal(hasSimpleDropdown && dropdownOpen, panelRef, closeAndFocusTrigger)
  const simplePosition = useNavbarPanelPosition(hasSimpleDropdown && dropdownOpen, localButtonRef.current, panelRef)

  const selectItem = () => {
    if (panelRef.current?.contains(panelRef.current.ownerDocument.activeElement)) closeAndFocusTrigger()
    else setOpenMode(null)
  }

  function focusPanel(edge: 'first' | 'last') {
    const panel = panelRef.current
    if (!panel) return
    const stops = navigationStops(panel)
    stops[edge === 'first' ? 0 : stops.length - 1]?.focus()
  }

  useLayoutEffect(() => {
    if (!dropdownOpen || !pendingFocus.current) return
    focusPanel(pendingFocus.current)
    pendingFocus.current = null
  }, [dropdownOpen])

  function handleNavigationKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !hasExpandable) return
    const trigger = localButtonRef.current
    const panel = panelRef.current
    const target = event.target as HTMLElement
    if (!event.currentTarget.contains(target) && !panel?.contains(target)) return
    if (event.key === 'Escape' && dropdownOpen) {
      event.preventDefault()
      closeAndFocusTrigger()
      return
    }
    if (target === trigger && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const edge = event.key === 'ArrowDown' ? 'first' : 'last'
      if (dropdownOpen) focusPanel(edge)
      else pendingFocus.current = edge
      setOpenMode('activation')
      return
    }
    if (!panel || !trigger) return
    const stops = navigationStops(panel)
    const index = stops.indexOf(target)
    if (event.key === 'Tab' && stops.length) {
      if (target === trigger && !event.shiftKey) {
        event.preventDefault()
        stops[0].focus()
      } else if (index === 0 && event.shiftKey) {
        event.preventDefault()
        trigger.focus()
      } else if (index === stops.length - 1 && !event.shiftKey) {
        const next = navigationStops(trigger.ownerDocument).find(element =>
          !panel.contains(element) && !!(trigger.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
        )
        if (next) {
          event.preventDefault()
          next.focus()
        }
      } else if (index >= 0) {
        event.preventDefault()
        stops[index + (event.shiftKey ? -1 : 1)]?.focus()
      }
      return
    }
    if (index < 0 || target.matches('input, textarea, select, [contenteditable]')) return
    const positions: Record<string, number> = {
      ArrowDown: (index + 1) % stops.length,
      ArrowUp: (index + stops.length - 1) % stops.length,
      Home: 0,
      End: stops.length - 1
    }
    const next = positions[event.key]
    if (next === undefined) return
    event.preventDefault()
    stops[next]?.focus()
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleNavigationKeys}
      onBlur={event => {
        if (!dropdownOpen) return
        const next = event.relatedTarget as Node | null
        // WebKit can blur a button on mousedown without focusing the clicked command.
        if (!next && pointerInPanel.current) return
        if (!event.currentTarget.contains(next) && !panelRef.current?.contains(next)) setOpenMode(null)
      }}
      style={{ position: 'relative' }}
    >
      <Trigger
        href={href}
        type={href ? undefined : 'button'}
        tabIndex={href ? 0 : undefined}
        ref={(el: HTMLElement | null) => {
          localButtonRef.current = el
          if (typeof buttonRef === 'function') buttonRef(el)
        }}
        onClick={handleClick}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        aria-expanded={hasExpandable ? dropdownOpen : undefined}
        aria-controls={hasExpandable && dropdownOpen ? panelId : undefined}
        aria-current={isActive ? 'page' : undefined}
        aria-label={item.children ? item.label : undefined}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: padding ?? '0.5rem 0.875rem',
          backgroundColor: hoverEffect === 'solid' && isActive ? '#fff' : (hoverEffect === 'pill' || hoverEffect === 'solid') && !isActive && (hasExpandable ? dropdownOpen : isHovered)
            ? 'var(--bg-tertiary)'
            : 'transparent',
          border: 'none',
          borderRadius: hoverEffect === 'underline' ? 0 : 'var(--radius-md)',
          boxShadow:
            hoverEffect === 'underline' && (isActive || (hasExpandable ? dropdownOpen : isHovered))
              ? `inset 0 -2px 0 ${isActive ? ACTIVE_COLOR : 'var(--text-primary)'}`
              : hoverEffect === 'solid' && isActive ? 'inset 0 0 0 1px var(--border-subtle)' : 'none',
          color: hoverEffect === 'solid' && isActive ? '#171717' : hoverEffect === 'none'
            ? (isActive ? ACTIVE_COLOR : 'var(--text-secondary)')
            : isActive
              ? ACTIVE_COLOR
              : (hasExpandable ? dropdownOpen : isHovered)
                ? 'var(--text-primary)'
                : 'var(--text-secondary)',
          fontSize: fontSize ?? '0.875rem',
          fontWeight: isActive ? 500 : 400,
          textDecoration: 'none',
          cursor: 'pointer',
          transition: 'background-color .15s, color .15s, box-shadow .15s, transform .15s',
          transform: isPressed ? 'scale(0.97)' : 'scale(1)',
          zIndex: 1
        }}
      >
        {item.icon && (
          <span aria-hidden="true" style={{
            display: 'flex',
            transition: 'transform 0.15s ease',
            transform: hoverEffect === 'pill' && isHovered && !isActive ? 'scale(1.1)' : 'scale(1)'
          }}>
            {item.icon}
          </span>
        )}
        {item.children ?? item.label}
        {hasExpandable && (
          <ChevronDown16Regular style={{
            marginLeft: '0.125rem',
            transition: 'transform 0.2s ease',
            transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            opacity: 0.6
          }} />
        )}
        {item.badge !== undefined && (
          <span style={{
            backgroundColor: isActive ? 'var(--bg-active)' : 'var(--bg-hover)',
            color: isActive ? 'var(--active-color)' : 'var(--text-secondary)',
            padding: '0.125rem 0.5rem',
            borderRadius: 'var(--radius-lg)',
            fontSize: '0.75rem',
            fontWeight: 500,
            transition: 'all 0.15s ease'
          }}>
            {item.badge}
          </span>
        )}
      </Trigger>

      {/* Simple dropdown menu */}
      {hasSimpleDropdown && dropdownOpen && (
        <NavbarPortal anchor={localButtonRef.current}>
          <div id={panelId} ref={panelRef} data-nav-dropdown-panel=""
            onMouseEnter={cancelClose} onMouseLeave={scheduleClose} style={{
            ...simplePosition,
            minWidth: `min(${item.dropdownItems!.some(d => d.description) ? 280 : 200}px, calc(100vw - 16px))`,
            maxWidth: 'calc(100vw - 16px)',
            backgroundColor: 'var(--bg-dropdown)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-dropdown)',
            padding: 6,
            zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.dropdown})`,
            animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)'
          }}>
            {item.dropdownItems!.map(dropItem => (
              <NavDropdownMenuItem
                key={dropItem.id}
                item={dropItem}
                onSelect={selectItem}
              />
            ))}
          </div>
        </NavbarPortal>
      )}

      {/* Mega menu panel */}
      {hasMega && (
        <NavMegaPanel
          mega={item.mega!}
          id={panelId}
          panelRef={panelRef}
          isOpen={dropdownOpen}
          triggerEl={localButtonRef.current}
          onClose={closeAndFocusTrigger}
          onPanelMouseEnter={cancelClose}
          onPanelMouseLeave={scheduleClose}
          onItemSelect={selectItem}
        />
      )}
    </div>
  )
}

// NAVBAR
type NavbarSize = 'sm' | 'md' | 'lg'
type NavbarBackground = 'solid' | 'transparent' | 'glass' | 'none'
type NavbarItemsAlignment = 'left' | 'center' | 'right'
type NavbarDensity = 'comfortable' | 'compact'
type NavbarHoverEffect = 'solid' | 'pill' | 'underline' | 'highlight' | 'none'
type NavbarLayout = 'nav' | 'search'

const NAVBAR_SIZE_TOKENS: Record<NavbarSize, {
  height: number
  itemPadding: string
  fontSize: string
  logoScale: number
  horizontalPadding: string
  gap: string
}> = {
  sm: { height: 56, itemPadding: '0.375rem 0.625rem', fontSize: '0.8125rem', logoScale: 0.85, horizontalPadding: '1.5rem', gap: '0.375rem' },
  md: { height: 64, itemPadding: '0.5rem 0.875rem', fontSize: '0.875rem', logoScale: 1, horizontalPadding: '2rem', gap: '0.5rem' },
  lg: { height: 80, itemPadding: '0.625rem 1.125rem', fontSize: '0.9375rem', logoScale: 1.15, horizontalPadding: '2.5rem', gap: '0.625rem' }
}

const NAVBAR_COMPACT_OVERRIDES: Record<NavbarSize, {
  height: number
  itemPadding: string
  fontSize: string
  logoScale: number
}> = {
  sm: { height: 40, itemPadding: '0.1875rem 0.375rem', fontSize: '0.75rem',   logoScale: 0.65 },
  md: { height: 48, itemPadding: '0.25rem 0.5rem',     fontSize: '0.8125rem', logoScale: 0.78 },
  lg: { height: 56, itemPadding: '0.375rem 0.75rem',   fontSize: '0.875rem',  logoScale: 0.9 }
}
const NAVBAR_DENSITY_GAP: Record<NavbarDensity, string> = {
  comfortable: '0.25rem',
  compact: '0.125rem'
}

export interface NavbarProps {
  'aria-label'?: string
  /** Switch to the mobile drawer below this container width, in pixels. */
  mobileBreakpoint?: number
  logo?: ReactNode | null
  /** Format of the built-in Webba logo. A custom logo replaces it. */
  logoType?: 'icon' | 'wordmark'
  /** Logo height in pixels. Defaults to the height for the current navbar size and density. */
  logoSize?: number
  items?: NavbarItem[]
  value?: string
  onNavigate?: (id: string) => void
  /** Utilities rendered before search on desktop and before actions in the mobile menu. */
  leadingActions?: ReactNode
  actions?: ReactNode
  /** Action kept visible after the mobile menu toggle. */
  mobileTrailingAction?: ReactNode
  /** Size of internal action buttons (search, mobile menu, default sign-in). Match this with your custom `actions` buttons for visual consistency. Default: `md`. */
  actionsSize?: ControlSize
  showSearch?: boolean
  /** Label for the field-shaped desktop search trigger. Mobile uses the icon trigger. */
  searchLabel?: string
  /** Opens search when the inline field is clicked, or when the navbar uses a search button. */
  onSearchClick?: () => void
  sticky?: boolean
  /** Center the bar with a gutter around its surface. Works with static and sticky positioning. */
  floating?: boolean
  /** Size preset; `sm` (56px), `md` (64px, default), `lg` (80px). Drives height, padding, and font-size. */
  size?: NavbarSize
  /** Background style; `solid` (default, bg + shadow), `transparent` (no bg, no shadow), `glass` (blurred translucent), `none` (no background at all, for custom headers). */
  background?: NavbarBackground
  /** Solid surface token. Use `page` when the navbar should meet the page without a color seam. @default 'raised' */
  surface?: 'page' | 'raised'
  /** Alignment of nav items within the navbar; `left` (default), `center`, `right`. */
  itemsAlignment?: NavbarItemsAlignment
  /** Density preset. `comfortable` (default) keeps item padding and gap as designed. `compact` shrinks the whole bar (height, logo, padding, fontSize). Pairs with any `size`. */
  density?: NavbarDensity
  /** Visual style applied on hover and on the active item. `pill` (default) is the sliding rounded background indicator. `underline` is an animated bottom bar. `highlight` shifts only the text colour to the brand colour. `none` disables the hover/active visual entirely. */
  hoverEffect?: NavbarHoverEffect
  /** Layout preset. `nav` (default) renders logo + items + actions. `search` renders logo + a centered real `<input>` + actions; nav `items` are ignored in this mode. Use `searchInline` to control the input. */
  layout?: NavbarLayout
  /** When `layout="search"`, this controls the inline search input. `placeholder` defaults to "Search…". `onSubmit` fires on Enter with the current value. `width` defaults to `min(560px, 50vw)`. */
  searchInline?: {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    onSubmit?: (value: string) => void
    width?: number | string
  }
  /** When true, the navbar is fully transparent (no bg / blur / shadow) at scroll position 0 and smoothly fades to its `background` value once the user scrolls past `scrollFadeThreshold`. Useful for hero/landing pages. */
  scrollFade?: boolean
  /** Scroll offset (in px) at which the navbar starts gaining its background. Default: `0`. */
  scrollFadeThreshold?: number
  /** Force mobile mode regardless of screen size (useful for previews) */
  forceMobile?: boolean
  /** Force desktop mode regardless of container size (useful for previews) */
  forceDesktop?: boolean
  /** Custom content for the left section (overrides logo + items) */
  leftContent?: ReactNode
  /** Custom content for the center section */
  centerContent?: ReactNode
  /** Custom content for the right section (overrides actions) */
  rightContent?: ReactNode
  /** Raw height override in pixels. If set, overrides the value derived from `size`. */
  height?: number
  /** Show bottom border (default: false) */
  borderBottom?: boolean
}



const defaultNavItems: NavbarItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products', dropdownItems: [
    { id: 'product-1', label: 'Product 1' },
    { id: 'product-2', label: 'Product 2' },
    { id: 'product-3', label: 'Product 3' }
  ]},
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' }
]

export function Navbar({
  'aria-label': navigationLabel = 'Main navigation',
  mobileBreakpoint = 1024,
  logo,
  logoType = 'wordmark',
  logoSize,
  items,
  value = 'home',
  onNavigate,
  leadingActions,
  actions,
  mobileTrailingAction,
  actionsSize = 'md',
  showSearch = true,
  searchLabel,
  onSearchClick,
  sticky = true,
  floating = false,
  size = 'md',
  background,
  surface = 'raised',
  itemsAlignment,
  density = 'comfortable',
  hoverEffect = 'pill',
  layout = 'nav',
  searchInline,
  scrollFade = false,
  scrollFadeThreshold = 0,
  forceMobile = false,
  forceDesktop = false,
  leftContent,
  centerContent,
  rightContent,
  height: heightProp,
  borderBottom = false
}: NavbarProps) {
  const { shadows } = useForge()
  const navItems = items ?? defaultNavItems

  const resolvedBackground: NavbarBackground = background ?? 'solid'
  const resolvedAlignment: NavbarItemsAlignment = itemsAlignment ?? 'left'

  const baseTokens = NAVBAR_SIZE_TOKENS[size]
  const sizeTokens = density === 'compact'
    ? { ...baseTokens, ...NAVBAR_COMPACT_OVERRIDES[size] }
    : baseTokens
  const logoContent = logo === undefined
    ? <WebbaLogo type={logoType} height={logoSize ?? 28 * sizeTokens.logoScale} />
    : logo
  const effectiveItemPadding = sizeTokens.itemPadding
  const effectiveItemGap = NAVBAR_DENSITY_GAP[density]
  const resolvedHeight = heightProp ?? sizeTokens.height

  const hasSlotContent = !!(leftContent || centerContent || rightContent)


  // Scroll-fade: track window scroll when enabled
  const [hasScrolledPastThreshold, setHasScrolledPastThreshold] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.scrollY > scrollFadeThreshold
  })

  useEffect(() => {
    if (!scrollFade) return
    const update = () => setHasScrolledPastThreshold(window.scrollY > scrollFadeThreshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [scrollFade, scrollFadeThreshold])

  // Effective background: at scroll 0 with scrollFade enabled, render as "none"
  // and smoothly transition to the resolvedBackground when scrolled.
  const effectiveBackground: NavbarBackground = scrollFade && !hasScrolledPastThreshold
    ? 'none'
    : resolvedBackground

  const [localMobileMenuOpen, setLocalMobileMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<Map<string, HTMLElement>>(new Map())
  const indicatorRef = useRef<HTMLDivElement>(null)
  const previousActiveId = useRef(value)
  const [isContainerMobile, setIsContainerMobile] = useState(false)

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav || forceDesktop || forceMobile) return
    // Padding changes between layouts. Use the border box to avoid oscillating at the breakpoint.
    const update = () => setIsContainerMobile(nav.offsetWidth < mobileBreakpoint)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(nav, { box: 'border-box' })
    return () => observer.disconnect()
  }, [forceDesktop, forceMobile, mobileBreakpoint])

  // Combined mobile state: forceMobile prop OR container width (forceDesktop overrides)
  const isMobile = forceDesktop ? false : (forceMobile || isContainerMobile)

  const useGridLayout = !isMobile && (resolvedAlignment === 'center' || layout === 'search') && !hasSlotContent

  // Navigation context for sidebar integration
  const navigation = useNavigation()

  // Register navbar in context
  useEffect(() => {
    navigation.registerNavbar()
    return () => navigation.unregisterNavbar()
  }, [])

  // A sidebar can mount after the navbar, so keep a locally opened menu visible during handoff.
  const hasSidebar = navigation.sidebarSections.length > 0
  const setSharedMobileMenuOpen = navigation.setMobileMenuOpen
  const mobileMenuOpen = localMobileMenuOpen || (hasSidebar && navigation.mobileMenuOpen)
  const setMobileMenuOpen = (open: boolean) => {
    if (hasSidebar) {
      setSharedMobileMenuOpen(open)
      setLocalMobileMenuOpen(false)
    } else {
      setLocalMobileMenuOpen(open)
    }
  }
  const mobileMenuId = useId()

  useEffect(() => {
    if (!localMobileMenuOpen) return
    if (isMobile && !hasSidebar) return
    if (isMobile) setSharedMobileMenuOpen(true)
    setLocalMobileMenuOpen(false)
  }, [hasSidebar, isMobile, localMobileMenuOpen, setSharedMobileMenuOpen])

  useEffect(() => {
    if (!isMobile && hasSidebar && navigation.mobileMenuOpen) setSharedMobileMenuOpen(false)
  }, [isMobile, hasSidebar, navigation.mobileMenuOpen, setSharedMobileMenuOpen])

  useLayoutEffect(() => {
    const row = containerRef.current
    const indicator = indicatorRef.current
    const active = value ? buttonRefs.current.get(value) : undefined
    const selectionChanged = previousActiveId.current !== value
    previousActiveId.current = value
    if (!row || !indicator || !active) return
    function measure(animate: boolean) {
      if (!row || !indicator || !active) return
      // Offset coordinates stay in the row's CSS pixels inside scaled previews.
      let left = 0
      let top = 0
      for (let el: HTMLElement | null = active; el && el !== row; el = el.offsetParent as HTMLElement | null) {
        left += el.offsetLeft
        top += el.offsetTop
      }
      if (indicator.style.left === left + 'px' && indicator.style.top === top + 'px' &&
          indicator.style.width === active.offsetWidth + 'px' && indicator.style.height === active.offsetHeight + 'px') return
      indicator.style.transition = animate ? 'left .2s ease, width .2s ease' : 'none'
      indicator.style.left = left + 'px'
      indicator.style.top = top + 'px'
      indicator.style.width = active.offsetWidth + 'px'
      indicator.style.height = active.offsetHeight + 'px'
    }
    measure(selectionChanged)
    // A sibling changing width can shift the active item without resizing it.
    const observer = new ResizeObserver(() => measure(false))
    observer.observe(row)
    for (const button of buttonRefs.current.values()) observer.observe(button)
    return () => observer.disconnect()
  }, [value, navItems, isMobile, density, size, resolvedAlignment, logo, logoSize, logoType, layout, hoverEffect, hasSlotContent])

  const handleItemClick = (item: NavbarItem) => {
    if (item.onClick) {
      item.onClick()
    } else if (onNavigate) {
      onNavigate(item.id)
    }
    setMobileMenuOpen(false)
  }

  const inlineSearch = <SearchInput size={layout === 'nav' || size === 'sm' ? 'sm' : 'md'}
    aria-label={searchLabel ?? 'Search'} placeholder={searchInline?.placeholder}
    value={searchInline?.value} onValueChange={searchInline?.onChange}
    onClick={onSearchClick}
    style={{ width: searchInline?.width ?? (layout === 'nav' || isMobile ? 'min(12rem, 32vw)' : 'min(360px, 32vw)'),
      maxWidth: '100%', minWidth: 0, '--field-surface': 'var(--bg-tertiary)' } as CSSProperties}
    onKeyDown={event => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || !searchInline?.onSubmit) return
      event.preventDefault()
      searchInline.onSubmit((event.currentTarget as HTMLInputElement).value)
    }} />

  return (
    <>
      <nav
        aria-label={navigationLabel}
        data-floating={floating || undefined}
        ref={navRef}
        style={{
          position: sticky ? 'sticky' : 'relative',
          top: floating ? sticky ? 'max(.5rem, env(safe-area-inset-top))' : undefined : 0,
          left: 0,
          right: 0,
          ...(floating && {
            boxSizing: 'border-box',
            width: 'min(calc(100% - 1.5rem), 76rem)',
            marginInline: 'auto',
            marginBlock: '.5rem',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
          }),
          minHeight: resolvedHeight,
          backgroundColor:
            effectiveBackground === 'glass' ? 'color-mix(in srgb, var(--bg-secondary) 60%, transparent)' :
            effectiveBackground === 'transparent' ? 'transparent' :
            effectiveBackground === 'none' ? 'transparent' :
            surface === 'page' ? 'var(--bg-primary)' : 'var(--bg-secondary)',
          backdropFilter: effectiveBackground === 'glass' ? 'blur(12px)' : 'none',
          WebkitBackdropFilter: effectiveBackground === 'glass' ? 'blur(12px)' : 'none',
          boxShadow: shadows && effectiveBackground === 'solid' ? SHADOWS.soft.sm : 'none',
          borderBottom: borderBottom ? '1px solid var(--border-subtle)' : undefined,
          zIndex: Z_INDEX.sticky,
          display: useGridLayout ? 'grid' : 'flex',
          gridTemplateColumns: useGridLayout ? 'minmax(min-content, 1fr) auto minmax(min-content, 1fr)' : undefined,
          alignItems: 'center',
          justifyContent: isMobile ? (logoContent ? 'space-between' : 'flex-end') : undefined,
          // Vertical padding is driven by minHeight; keep horizontal only so the size preset
          // (56/64/80) actually controls the nav height.
          padding: isMobile ? '0 1rem' : `0 ${sizeTokens.horizontalPadding}`,
          overflow: 'visible',
          transition: 'background-color 0.25s ease, backdrop-filter 0.25s ease, -webkit-backdrop-filter 0.25s ease, box-shadow 0.25s ease'
        }}
      >
        {/* Custom 3-section layout when leftContent/centerContent/rightContent are provided */}
        {(leftContent || centerContent || rightContent) ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              {leftContent}
            </div>
            {centerContent && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {centerContent}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flex: 1 }}>
              {rightContent}
            </div>
          </>
        ) : (
          <>
            {/* Logo */}
            {logoContent && (
              <div data-navbar-sized-logo={logo !== undefined && logoSize !== undefined || undefined} style={{
                height: logoSize,
                gridColumn: useGridLayout ? 1 : undefined,
                justifySelf: useGridLayout ? 'start' : undefined,
                marginRight: isMobile ? 0 : '1rem',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-primary)',
                transform: logo !== undefined && logoSize === undefined && sizeTokens.logoScale !== 1 ? `scale(${sizeTokens.logoScale})` : undefined,
                transformOrigin: 'left center'
              }}>
                {logoContent}
              </div>
            )}

            {layout === 'search' && !isMobile && showSearch && (
              <div style={{ gridColumn: 2, display: 'flex', alignItems: 'center', minWidth: 0 }}>{inlineSearch}</div>
            )}

            <div
              ref={containerRef}
              style={{
                gridColumn: useGridLayout ? 2 : undefined,
                position: 'relative',
                display: isMobile || layout === 'search' ? 'none' : 'flex',
                alignItems: 'center',
                gap: effectiveItemGap,
                flex: resolvedAlignment === 'center' ? undefined : 1,
                justifyContent:
                  resolvedAlignment === 'right' ? 'flex-end' :
                  'flex-start',
                overflow: 'visible'
              }}
            >
              {hoverEffect === 'pill' && navItems.some(item => item.id === value) && (
                <div ref={indicatorRef} aria-hidden="true" data-navbar-indicator
                  style={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    backgroundColor: 'var(--bg-active, var(--bg-tertiary))',
                    borderRadius: 'var(--radius-md)',
                    zIndex: 0
                  }}
                />
              )}

              {navItems.map(item => (
                <NavItem
                  key={item.id}
                  item={item}
                  isActive={value === item.id}
                  onClick={() => handleItemClick(item)}
                  hasNavigateHandler={Boolean(onNavigate)}
                  padding={effectiveItemPadding}
                  fontSize={sizeTokens.fontSize}
                  hoverEffect={hoverEffect}
                  buttonRef={(el) => {
                    if (el) buttonRefs.current.set(item.id, el)
                    else buttonRefs.current.delete(item.id)
                  }}
                />
              ))}
            </div>

            {/* Actions */}
            <div style={{
              gridColumn: useGridLayout ? 3 : undefined,
              justifySelf: useGridLayout ? 'end' : undefined,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              overflow: 'visible'
            }}>
              {!isMobile && leadingActions}
              {showSearch && (layout !== 'search' || isMobile) && (
                searchInline || (layout === 'search' && !onSearchClick) ? (
                  inlineSearch
                ) : searchLabel && !isMobile ? (
                  <Button
                    variant="outline"
                    size={actionsSize}
                    icon={<Search20Regular />}
                    type="button"
                    onClick={onSearchClick}
                    style={{ minWidth: '10rem', justifyContent: 'flex-start', color: 'var(--text-muted)' }}
                  >
                    {searchLabel}
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size={actionsSize === 'md' ? 'icon' : `icon-${actionsSize}`}
                    icon={<Search20Regular />}
                    type="button"
                    aria-label={searchLabel ?? 'Search'}
                    onClick={onSearchClick}
                  />
                )
              )}

              {/* Custom actions or default login button */}
              {!isMobile && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                  overflow: 'visible'
                }}>
                  {actions ?? (
                    <Button size={actionsSize} fullWidth={false}>Sign in</Button>
                  )}
                </div>
              )}

              {/* Mobile menu button */}
              {isMobile && (
                <Button
                  variant="ghost"
                  size={actionsSize === 'md' ? 'icon' : `icon-${actionsSize}`}
                  icon={<Navigation20Regular />}
                  type="button"
                  aria-label="Open menu"
                  aria-haspopup="dialog"
                  aria-expanded={mobileMenuOpen}
                  aria-controls={mobileMenuOpen ? mobileMenuId : undefined}
                  onClick={() => setMobileMenuOpen(true)}
                />
              )}
              {isMobile && mobileTrailingAction}
            </div>
          </>
        )}
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobile && mobileMenuOpen && (
        <NavbarPortal anchor={navRef.current}>
          <MobileMenu
            id={mobileMenuId}
            solidActive={hoverEffect === 'solid'}
            items={navItems}
            value={value}
            onItemClick={handleItemClick}
            hasNavigateHandler={Boolean(onNavigate)}
            onClose={() => setMobileMenuOpen(false)}
            actions={leadingActions || actions ? <>{leadingActions}{actions}</> : undefined}
            sidebarSections={navigation.sidebarVisible ? [] : navigation.sidebarSections}
            sidebarActiveId={navigation.sidebarActiveId}
            onSidebarNavigate={navigation.onSidebarNavigate}
          />
        </NavbarPortal>
      )}

    </>
  )
}

// MOBILE MENU
interface MobileMenuProps {
  solidActive?: boolean
  id: string
  items: NavbarItem[]
  value?: string
  onItemClick: (item: NavbarItem) => void
  hasNavigateHandler: boolean
  onClose: () => void
  actions?: ReactNode
  // Sidebar integration
  sidebarSections?: SidebarNavSection[]
  sidebarActiveId?: string
  onSidebarNavigate?: (id: string) => void
}

// MOBILE MENU ITEM (with animations)
interface MobileMenuItemProps {
  solidActive?: boolean
  item: NavbarItem
  isActive: boolean
  onClick: () => void
  hasNavigateHandler: boolean
  index: number
}

function MobileMenuItem({ item, solidActive, isActive, onClick, hasNavigateHandler, index }: MobileMenuItemProps) {
  const [isPressed, setIsPressed] = useState(false)
  const Trigger = item.href ? 'a' : 'button'

  return (
    <Trigger
      href={item.href}
      type={item.href ? undefined : 'button'}
      tabIndex={item.href ? 0 : undefined}
      aria-current={isActive ? 'page' : undefined}
      onClick={event => {
        if (item.href && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return
        if (item.href && (item.onClick || hasNavigateHandler)) event.preventDefault()
        onClick()
      }}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: '100%',
        padding: '0.875rem 1rem',
        backgroundColor: isActive && solidActive ? '#fff' : isActive ? 'var(--bg-active, var(--bg-tertiary))' : 'transparent',
        border: 'none',
        borderRadius: 'var(--radius-md)',
        color: isActive && solidActive ? '#171717' : isActive ? ACTIVE_COLOR : 'var(--text-primary)',
        fontSize: '0.9375rem',
        fontWeight: isActive ? 500 : 400,
        textDecoration: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isPressed ? 'scale(0.98)' : 'scale(1)',
        animation: `var(--forge-motion-animation, slideInRight 0.25s ease ${index * 0.03}s both)`
      }}
    >
      {item.icon && (
        <span aria-hidden="true" style={{
          display: 'flex',
          fontSize: 20,
          transition: 'transform 0.15s ease',
          transform: isActive ? 'scale(1.1)' : 'scale(1)'
        }}>
          {item.icon}
        </span>
      )}
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.badge !== undefined && (
        <span style={{
          backgroundColor: isActive ? 'var(--bg-active)' : 'var(--bg-hover)',
          color: isActive ? 'var(--active-color)' : 'var(--text-secondary)',
          padding: '0.125rem 0.625rem',
          borderRadius: 'var(--radius-lg)',
          fontSize: '0.75rem',
          fontWeight: 500,
          transition: 'all 0.15s ease'
        }}>
          {item.badge}
        </span>
      )}
    </Trigger>
  )
}

function MobileMenu({
  solidActive,
  id,
  items,
  value,
  onItemClick,
  hasNavigateHandler,
  onClose,
  actions,
  sidebarSections = [],
  sidebarActiveId,
  onSidebarNavigate
}: MobileMenuProps) {
  const [closeButtonHovered, setCloseButtonHovered] = useState(false)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  const hasSidebar = sidebarSections.length > 0
  const layer = useModalLayer({ open: true, onClose })

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      return next
    })
  }

  const handleSidebarItemClick = (item: SidebarNavItem, event: React.MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented) return
    const isLink = event.currentTarget.tagName === 'A'
    if (isLink && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return
    if (isLink && (item.onClick || onSidebarNavigate)) event.preventDefault()
    if (item.onClick) {
      item.onClick()
    } else if (onSidebarNavigate) {
      onSidebarNavigate(item.id)
    }
    layer.dismiss()
  }

  return (
    <ModalLayerContext.Provider value={layer.id}>
      <div ref={layer.boundaryRef} style={{ display: 'contents' }}>
      {/* Overlay */}
      <div
        onClick={layer.dismiss}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: `calc(${Z_INDEX.drawerBackdrop} + var(--forge-modal-layer-offset, 0))`,
          animation: 'var(--forge-motion-animation, fadeIn 0.2s ease)'
        }}
      />

      {/* Menu panel */}
      <div id={id} ref={layer.dialogRef} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} tabIndex={-1} style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: 300,
        maxWidth: '85vw',
        backgroundColor: 'var(--bg-secondary)',
        zIndex: `calc(${Z_INDEX.drawer} + var(--forge-modal-layer-offset, 0))`,
        display: 'flex',
        flexDirection: 'column',
        animation: 'var(--forge-motion-animation, slideInRight 0.25s cubic-bezier(0.4, 0, 0.2, 1))',
        borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          <span id={`${id}-title`} style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text-primary)'
          }}>
            Menu
          </span>
          <button
            ref={layer.initialFocusRef}
            type="button"
            aria-label="Close menu"
            onClick={layer.dismiss}
            onMouseEnter={() => setCloseButtonHovered(true)}
            onMouseLeave={() => setCloseButtonHovered(false)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              backgroundColor: closeButtonHovered ? 'var(--bg-tertiary)' : 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            <Dismiss20Regular />
          </button>
        </div>

        {/* Items */}
        <nav aria-label="Mobile navigation" style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '0.75rem'
        }}
        className="forge-scrollbar-thin"
        >
          {/* Navbar items */}
          {items.map((item, index) => {
            const megaItems = item.mega
              ? item.mega.columns.flatMap(col => [
                  ...(col.title ? [{ __title: col.title, id: `__title-${col.id}` }] : []),
                  ...col.items.map(i => ({ __item: i as NavDropdownItem, id: i.id }))
                ])
              : null
            const hasSubItems = megaItems !== null || (!!item.dropdownItems && item.dropdownItems.length > 0)
            const groupId = `${id}-main-${encodeURIComponent(item.id)}`
            const isExpanded = expandedItems.has(groupId)

            if (!hasSubItems) {
              return (
                <MobileMenuItem
                  solidActive={solidActive}
                  key={item.id}
                  item={item}
                  isActive={value === item.id}
                  onClick={() => onItemClick(item)}
                  hasNavigateHandler={hasNavigateHandler}
                  index={index}
                />
              )
            }

            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? groupId : undefined}
                  aria-current={value === item.id ? 'page' : undefined}
                  onClick={() => toggleExpanded(groupId)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    width: '100%',
                    padding: '0.875rem 1rem',
                    backgroundColor: value === item.id ? 'var(--bg-active, var(--bg-tertiary))' : 'transparent',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    color: value === item.id ? ACTIVE_COLOR : 'var(--text-primary)',
                    fontSize: '0.9375rem',
                    fontWeight: value === item.id ? 500 : 400,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background-color 0.15s ease',
                    animation: `var(--forge-motion-animation, slideInRight 0.25s ease ${index * 0.03}s both)`
                  }}
                >
                  {item.icon && <span aria-hidden="true" style={{ display: 'flex', fontSize: 20 }}>{item.icon}</span>}
                  <span style={{ flex: 1 }}>{item.label}</span>
                  <ChevronDown20Regular style={{
                    transition: 'transform 0.2s ease',
                    transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                    color: 'var(--text-muted)'
                  }} />
                </button>

                {isExpanded && (
                  <div id={groupId} style={{ marginLeft: '0.5rem', marginTop: '0.25rem', marginBottom: '0.25rem' }}>
                    {item.mega && megaItems && megaItems.map(entry => {
                      if ('__title' in entry) {
                        return (
                          <div key={entry.id} style={{
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                            padding: '0.5rem 0.75rem 0.25rem'
                          }}>
                            {entry.__title}
                          </div>
                        )
                      }
                      return (
                        <div key={entry.id} style={{ padding: '0 0.25rem' }}>
                          <NavDropdownMenuItem
                            item={entry.__item}
                            onSelect={layer.dismiss}
                          />
                        </div>
                      )
                    })}
                    {item.mega?.featured && <NavMegaFeaturedCard featured={item.mega.featured} onSelect={layer.dismiss} />}
                    {item.mega?.footer && <MegaFooter onNavigate={layer.dismiss} style={{ padding: '.5rem .75rem' }}>{item.mega.footer}</MegaFooter>}
                    {!item.mega && item.dropdownItems && item.dropdownItems.map(dropItem => (
                      <div key={dropItem.id} style={{ padding: '0 0.25rem' }}>
                        <NavDropdownMenuItem
                          item={dropItem}
                          onSelect={layer.dismiss}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {/* Divider + Sidebar items */}
          {hasSidebar && (
            <>
              <div style={{
                height: 1,
                backgroundColor: 'var(--border-subtle)',
                margin: '0.75rem 0'
              }} />

              {sidebarSections.map((section, sectionIndex) => (
                <div key={sectionIndex} style={{ marginBottom: '0.75rem' }}>
                  {section.title && (
                    <div style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: '0.5rem',
                      paddingLeft: '0.75rem'
                    }}>
                      {section.title}
                    </div>
                  )}
                  {section.items.map(item => {
                    const isActive = sidebarActiveId === item.id
                    const hasChildren = item.children && item.children.length > 0
                    const href = hasChildren ? undefined : item.href
                    const Trigger = href ? 'a' : 'button'
                    const isExpanded = expandedItems.has(`sidebar-${item.id}`)
                    const groupId = `${id}-sidebar-${encodeURIComponent(item.id)}`
                    const hasActiveChild = hasChildren && item.children!.some(c => c.id === sidebarActiveId)

                    return (
                      <div key={item.id}>
                        <Trigger
                          href={href}
                          type={href ? undefined : 'button'}
                          aria-current={isActive ? 'page' : undefined}
                          aria-expanded={hasChildren ? isExpanded : undefined}
                          aria-controls={hasChildren && isExpanded ? groupId : undefined}
                          onClick={event => {
                            if (hasChildren) toggleExpanded(`sidebar-${item.id}`)
                            else handleSidebarItemClick(item, event)
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            width: '100%',
                            padding: '0.75rem',
                            backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
                            border: 'none',
                            borderRadius: 'var(--radius-md)',
                            color: isActive ? ACTIVE_COLOR : hasActiveChild ? 'var(--text-primary)' : 'var(--text-primary)',
                            fontSize: '0.875rem',
                            fontWeight: isActive || hasActiveChild ? 500 : 400,
                            cursor: 'pointer',
                            textAlign: 'left',
                            textDecoration: 'none',
                            transition: 'background-color 0.15s ease'
                          }}
                        >
                          {item.icon && <span aria-hidden="true" style={{ fontSize: 20, display: 'flex' }}>{item.icon}</span>}
                          <span style={{ flex: 1 }}>{item.label}</span>
                          {item.badge !== undefined && item.badge !== 0 && (
                            <span style={{
                              backgroundColor: isActive ? 'var(--bg-active)' : 'var(--bg-tertiary)',
                              color: isActive ? 'var(--active-color)' : 'var(--text-secondary)',
                              padding: '0.125rem 0.5rem',
                              borderRadius: 'var(--radius-lg)',
                              fontSize: '0.75rem',
                              fontWeight: 500
                            }}>
                              {item.badge}
                            </span>
                          )}
                          {hasChildren && (
                            <ChevronDown20Regular style={{
                              transition: 'transform 0.2s ease',
                              transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                              color: 'var(--text-muted)'
                            }} />
                          )}
                        </Trigger>

                        {/* Children */}
                        {hasChildren && isExpanded && (
                          <div id={groupId} style={{ marginLeft: '1rem', marginTop: '0.25rem' }}>
                            {item.children!.map(child => {
                              const isChildActive = sidebarActiveId === child.id
                              const ChildTrigger = child.href ? 'a' : 'button'
                              return (
                                <ChildTrigger
                                  key={child.id}
                                  href={child.href}
                                  type={child.href ? undefined : 'button'}
                                  aria-current={isChildActive ? 'page' : undefined}
                                  onClick={event => handleSidebarItemClick(child, event)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.625rem',
                                    width: '100%',
                                    padding: '0.5rem 0.75rem',
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    borderRadius: 'var(--radius-sm)',
                                    color: isChildActive ? ACTIVE_COLOR : 'var(--text-secondary)',
                                    fontSize: '0.8rem',
                                    fontWeight: isChildActive ? 500 : 400,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    textDecoration: 'none',
                                    transition: 'color 0.15s ease'
                                  }}
                                >
                                  {child.icon && <span style={{ fontSize: 16, display: 'flex' }}>{child.icon}</span>}
                                  <span style={{ flex: 1 }}>{child.label}</span>
                                </ChildTrigger>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </>
          )}
        </nav>

        {/* Actions */}
        {actions && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            padding: '1rem 1.25rem',
            borderTop: '1px solid var(--border-subtle)',
            animation: 'var(--forge-motion-animation, slideInUp 0.3s ease 0.1s both)'
          }}>
            {actions}
          </div>
        )}
      </div>
      </div>
    </ModalLayerContext.Provider>
  )
}

export { BottomNav } from './BottomNav'
