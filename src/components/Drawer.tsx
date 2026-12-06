import { ReactNode, forwardRef, useEffect, useMemo, useState, useRef, useLayoutEffect, useId, type MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Dismiss20Regular, ChevronDown20Regular, Navigation20Regular } from '@fluentui/react-icons'
import { useIsMobile, useResponsiveOverride } from '../hooks/useResponsive'
import { useNavigation } from '../hooks/useNavigation'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { ModalLayerContext, useModalLayer } from '../hooks/useModalLayer'
import { useDialogSurface, type DialogSurfaceProps } from '../hooks/useOverlayOpen'
import { Z_INDEX } from '../constants'
import { Button } from './Button'
import { DialogFooter, type DialogDismissProps } from './DialogFooter'
import { CardSurfaceContext } from './cardSurface'
import { panelHeaderAttributes, type PanelPresentationProps } from './panelPresentation'
import { SidebarChromeFooter, SidebarHeaderContent, SidebarSearch, SidebarTeamSwitcher, type SidebarSearchConfig, type SidebarTeamSwitcherConfig } from './SidebarChrome'
import type { SidebarAccountMenuProps } from './SidebarAccountMenu'
import '../styles/sidebar.css'

const drawerBackdropLayer = `calc(${Z_INDEX.drawerBackdrop} + var(--forge-modal-layer-offset, 0))`
const drawerPanelLayer = `calc(${Z_INDEX.drawer} + var(--forge-modal-layer-offset, 0))`

// APP SIDEBAR (Navigation drawer like Webba CS)
export interface NavItem {
  id: string
  icon: ReactNode
  label: string
  badge?: number | string
  badgeColor?: string
  /** Destination for a leaf item. Regular clicks use onClick or onNavigate if supplied. */
  href?: string
  onClick?: () => void
  // Collapsible children
  children?: NavItem[]
  defaultOpen?: boolean
  /** Overrides the sidebar's showSubmenuLine setting for this item's immediate child list. */
  showSubmenuLine?: boolean
}

export interface NavSection {
  title?: string
  items: NavItem[]
}

/**
 * Density preset for section-based navigation. `comfortable` (default) keeps the
 * current spacing; `compact` tightens padding and gap so ~30% more
 * items fit at the same height without changing the bar width.
 */
export type SidebarDensity = 'comfortable' | 'compact'

/**
 * Visual style applied on hover and on the active section item.
 * - `bg` (default): subtle background tint on hover, brand-color text on active.
 * - `border-left`: 3px left bar (brand on active, muted on hover).
 * - `dot`: small brand-tinted dot left of the icon (filled on active, ghosted on hover).
 * - `highlight`: text + icon shift to the brand colour. No bg, no bar.
 * - `none`: no hover or active visual at all (use sparingly).
 */
export type SidebarHoverEffect = 'bg' | 'border-left' | 'dot' | 'highlight' | 'none'

/**
 * Shared drawer concerns: open/close state, positioning, content, header,
 * footer, base styling. Used by Sidebar with sections and Sheet
 * and any future drawer-shaped surface.
 */
export interface DrawerBaseProps {
  /** Inline navigation, or a modal drawer. @default 'inline' */
  mode?: 'inline' | 'drawer'
  /** Visibility in drawer mode. @default true */
  open?: boolean
  onClose?: () => void // Only used in drawer mode
  /** Screen edge for drawer mode. @default 'left' */
  position?: 'left' | 'right'
  // Content
  logo?: ReactNode
  /** Logo rendered in place of `logo` when the sidebar is in collapsed
   *  (icon-rail) mode. Typically a square mark (32x32 to 40x40) sized to fit
   *  the 64px collapsed rail. If omitted, no logo is shown when collapsed. */
  compactLogo?: ReactNode
  /** Navigation sections and their nested items. Supply an empty array for an empty navigation. */
  sections: NavSection[]
  value?: string
  onNavigate?: (id: string) => void
  // Header
  /** Show the logo and search header. @default true */
  showHeader?: boolean
  headerContent?: ReactNode // Custom content rendered between logo and search
  /** Header action shown instead of headerContent in the collapsed icon rail. */
  compactHeaderContent?: ReactNode
  /** Space after headerContent before search or navigation. @default none */
  headerContentGap?: string
  /** Show the header search trigger. @default true */
  showSearch?: boolean
  /** @default 'Search...' */
  searchPlaceholder?: string
  /** @default 'Ctrl+K' */
  searchShortcut?: string
  onSearchClick?: () => void
  // Footer
  footerContent?: ReactNode
  bottomItems?: NavItem[]
  // Styling
  /** Surface for the inline sidebar. Drawer mode keeps its own opaque surface. @default 'solid' */
  background?: 'solid' | 'transparent'
  /** Expanded sidebar width in pixels. @default 240 */
  width?: number
  /** Custom width when in drawer mode on mobile. Overrides the default
   *  `calc(100vw - 48px)`. Accepts a number (px) or any CSS length string.
   *  Use this when 100vw - 48px is too wide for your design (e.g. a
   *  compact dashboard sidebar that should not eat the full screen). */
  drawerWidth?: number | string
  /** @default '100dvh' */
  height?: string
  accentColor?: string
  /** Round the drawer's outer edge. @default true */
  rounded?: boolean
  /** Keep the desktop layout at narrow widths. @default false */
  forceDesktop?: boolean
  /** Compact density reduces item padding and spacing. @default 'comfortable' */
  density?: SidebarDensity
  /** Hover and active indicator style for navigation items. @default 'bg' */
  hoverEffect?: SidebarHoverEffect
}

/**
 * Collapse-to-icons concern. Adds a toggle that shrinks the drawer to a
 * compact icon rail. Controlled via `collapsed` + `onCollapsedChange`.
 */
export interface DrawerCollapsibleProps extends DrawerBaseProps {
  /** In section-based navigation, true shows the collapse toggle and false is the default. */
  collapsible?: boolean
  /** Show the built-in collapse control. Set false when an adjacent control updates `collapsed`. @default true */
  showCollapseControl?: boolean
  collapsed?: boolean // Controlled collapsed state (icon-only mode)
  onCollapsedChange?: (collapsed: boolean) => void // Callback when collapsed state changes
}

/**
 * Drag-to-resize concern. Adds a resize handle on the trailing edge and
 * clamps the width between `minWidth` and `maxWidth`.
 */
export interface DrawerResizableProps extends DrawerBaseProps {
  /** Allow drag-resizing the sidebar. @default false */
  resizable?: boolean
  /** Minimum resizable width in pixels. @default 60 */
  minWidth?: number
  /** Maximum resizable width in pixels. @default 480 */
  maxWidth?: number
  onWidthChange?: (width: number) => void // Callback when width changes via resize
}

/**
 * Configuration for Sidebar navigation with sections.
 * Collapsible and resizable concerns are optional; consumers can opt in
 * to either or both.
 */
export type DrawerProps = DrawerBaseProps & Partial<DrawerCollapsibleProps & DrawerResizableProps>

export type SidebarSectionsProps = DrawerProps & {
  /** Pinned account dropdown shared with composed sidebars. */
  account?: SidebarAccountMenuProps
  search?: SidebarSearchConfig
  teamSwitcher?: SidebarTeamSwitcherConfig
  /** Show the vertical guide beside nested rows. Indentation is preserved when hidden. @default true */
  showSubmenuLine?: boolean
  /** Place the navigation scrollbar against the sidebar edge while keeping its links inset. @default false */
  navigationEdgeToEdge?: boolean
}

export const SidebarSections = forwardRef<HTMLDivElement, SidebarSectionsProps>(function SidebarSections({
  mode = 'inline',
  open = true,
  onClose,
  position = 'left',
  logo,
  compactLogo,
  sections,
  value,
  onNavigate,
  showHeader = true,
  headerContent,
  compactHeaderContent,
  headerContentGap,
  showSearch = true,
  searchPlaceholder = 'Search...',
  searchShortcut = 'Ctrl+K',
  onSearchClick,
  footerContent,
  account,
  search,
  teamSwitcher,
  showSubmenuLine = true,
  navigationEdgeToEdge = false,
  bottomItems,
  background = 'solid',
  width: initialWidth = 240,
  drawerWidth,
  height = '100dvh',
  accentColor,
  rounded = true,
  collapsible = false,
  showCollapseControl = true,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  resizable = false,
  minWidth = 60,
  maxWidth = 480,
  onWidthChange,
  forceDesktop = false,
  density = 'comfortable',
  hoverEffect = 'bg'
}, ref) {
  const isMobile = useIsMobile()
  const navigation = useNavigation()
  const sidebarId = useId()
  const [localMobileMenuOpen, setLocalMobileMenuOpen] = useState(false)
  const [isContainerMobile, setIsContainerMobile] = useState(false)
  const { element: containerRef, attach: attachContainer } = useForwardedElement(ref)

  // Collapsed state (uncontrolled fallback)
  const [internalCollapsed, setInternalCollapsed] = useState(false)
  const isCollapsed = collapsible ? (controlledCollapsed ?? internalCollapsed) : false
  const toggleCollapsed = () => {
    const next = !isCollapsed
    setInternalCollapsed(next)
    onCollapsedChange?.(next)
  }

  // Resizable state
  const [currentWidth, setCurrentWidth] = useState(initialWidth)
  const isResizing = useRef(false)

  useEffect(() => {
    setCurrentWidth(initialWidth)
  }, [initialWidth])

  useEffect(() => {
    if (!resizable) return
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const newWidth = Math.min(maxWidth, Math.max(minWidth, e.clientX - rect.left))
      setCurrentWidth(newWidth)
      onWidthChange?.(newWidth)
    }
    const handleMouseUp = () => {
      isResizing.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [resizable, minWidth, maxWidth, onWidthChange])

  const startResize = () => {
    isResizing.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }

  // Resolved width (collapsed overrides)
  const width = isCollapsed ? 64 : currentWidth

  // Detect container width with ResizeObserver
  useEffect(() => {
    // Skip detection if forceDesktop is enabled
    if (forceDesktop) {
      setIsContainerMobile(false)
      return
    }

    if (!containerRef.current) return

    const parent = containerRef.current.parentElement
    if (!parent) return

    // Check if parent is a fixed/absolute positioned container (like in DocsLayout)
    const parentStyle = window.getComputedStyle(parent)
    const isFixedParent = parentStyle.position === 'fixed' || parentStyle.position === 'absolute'

    // If parent is fixed/absolute, observe window resize instead
    if (isFixedParent) {
      const handleResize = () => {
        const isMobileNow = window.innerWidth < 1024
        setIsContainerMobile(isMobileNow)
      }
      handleResize() // Initial check
      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }

    // Otherwise, observe parent element width (for flex containers like in previews)
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const parentWidth = entry.contentRect.width
        const isMobileNow = parentWidth < 1024
        setIsContainerMobile(isMobileNow)

        // Adjust parent flex direction for mobile layout
        if (isMobileNow) {
          parent.style.flexDirection = 'column'
        } else {
          parent.style.flexDirection = ''
        }
      }
    })

    observer.observe(parent)
    return () => {
      observer.disconnect()
      // Reset parent style on unmount
      if (parent) parent.style.flexDirection = ''
    }
  }, [forceDesktop])

  // Combined mobile state (forceDesktop overrides)
  const isResponsiveMobile = forceDesktop ? false : isContainerMobile

  // Report sidebar visibility to navigation context
  // Sidebar is visible when: inline mode AND not in responsive mobile (or no navbar in mobile)
  useEffect(() => {
    const isVisible = mode === 'inline' && (!isResponsiveMobile || !navigation.hasNavbar)
    navigation.setSidebarVisible(isVisible)
    return () => navigation.setSidebarVisible(false)
  }, [isResponsiveMobile, navigation.hasNavbar, mode])

  // Register sidebar items in navigation context
  useEffect(() => {
    navigation.registerSidebar(sections, value, logo)
    navigation.setOnSidebarNavigate(onNavigate)
    return () => {
      navigation.unregisterSidebar()
      navigation.setOnSidebarNavigate(undefined)
    }
  }, [sections, value, logo, onNavigate])

  // Use shared mobile menu state if navbar exists, otherwise use local state
  const mobileMenuOpen = navigation.hasNavbar ? navigation.mobileMenuOpen : localMobileMenuOpen
  const setMobileMenuOpen = navigation.hasNavbar ? navigation.setMobileMenuOpen : setLocalMobileMenuOpen
  const isStandaloneMobile = mode === 'inline' && isResponsiveMobile && !navigation.hasNavbar
  const mobileMenuTitleId = useId()
  const drawerLayer = useModalLayer<HTMLElement>({
    open: mode === 'drawer' && open,
    onClose
  })
  const mobileLayer = useModalLayer<HTMLElement>({
    open: isStandaloneMobile && mobileMenuOpen,
    onClose: () => setMobileMenuOpen(false)
  })

  // Responsive width for drawer mode. The default `calc(100vw - 48px)`
  // is appropriate for navigation-heavy apps but too wide for compact
  // dashboards. Pass `drawerWidth` to override.
  const drawerOverride = typeof drawerWidth === 'number' ? `${drawerWidth}px` : drawerWidth
  const responsiveWidth = mode === 'drawer' && isMobile
    ? (drawerOverride ?? 'calc(100vw - 48px)')
    : width

  // Hover state for inline hover effects (no CSS dependency)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  // Collapsible state for items with children
  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
    const defaultExpanded = new Set<string>()
    const collectDefaults = (items: NavItem[]) => {
      items.forEach(item => {
        if (item.children && item.defaultOpen) {
          defaultExpanded.add(item.id)
        }
        if (item.children) collectDefaults(item.children)
      })
    }
    sections.forEach(section => collectDefaults(section.items))
    return defaultExpanded
  })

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

  // Auto-expand all ancestors when value is nested
  useEffect(() => {
    if (!value) return
    const toExpand: string[] = []
    const findAncestors = (items: NavItem[]): boolean => {
      for (const item of items) {
        if (item.id === value) return true
        if (item.children && findAncestors(item.children)) {
          toExpand.push(item.id)
          return true
        }
      }
      return false
    }
    sections.forEach(section => findAncestors(section.items))
    if (toExpand.length > 0) {
      setExpandedItems(prev => {
        const next = new Set(prev)
        toExpand.forEach(id => next.add(id))
        return next
      })
    }
  }, [value, sections])

  // Sliding indicator
  const navRef = useRef<HTMLElement>(null)
  const buttonRefs = useRef<Map<string, HTMLElement>>(new Map())
  const [indicatorStyle, setIndicatorStyle] = useState({ top: 0, left: 0, width: 0, height: 0, opacity: 0 })
  const [shouldAnimate, setShouldAnimate] = useState(false)

  // Check if active item is visible (not inside a collapsed ancestor)
  const isActiveItemVisible = (): boolean => {
    if (!value) return false
    const checkVisibility = (items: NavItem[]): 'found' | 'hidden' | 'not_found' => {
      for (const item of items) {
        if (item.id === value) return 'found'
        if (item.children) {
          const result = checkVisibility(item.children)
          if (result === 'found' || result === 'hidden') {
            return expandedItems.has(item.id) ? result : 'hidden'
          }
        }
      }
      return 'not_found'
    }
    for (const section of sections) {
      const result = checkVisibility(section.items)
      if (result === 'hidden') return false
      if (result === 'found') return true
    }
    return true
  }

  // Track previous expandedItems to detect expansion changes
  const prevExpandedRef = useRef<Set<string>>(new Set())

  // Track previous collapsed state to detect collapse toggle
  const prevCollapsedRef = useRef<boolean>(isCollapsed)

  // Update sliding indicator position
  useLayoutEffect(() => {
    const updateIndicator = () => {
      if (!value || !isActiveItemVisible()) {
        setIndicatorStyle(prev => ({ ...prev, opacity: 0 }))
        return
      }

      const activeButton = buttonRefs.current.get(value)
      if (!activeButton || !navRef.current) {
        setIndicatorStyle(prev => ({ ...prev, opacity: 0 }))
        return
      }

      // Use offsetTop/offsetLeft (pre-transform CSS pixels) instead of getBoundingClientRect
      // so the indicator stays aligned when the sidebar is rendered inside a CSS transform:
      // scale() ancestor (e.g. preview frames, zoom levels).
      const nav = navRef.current
      let top = activeButton.offsetTop
      let left = activeButton.offsetLeft
      // Walk up from activeButton's offsetParent chain until we reach nav, summing offsets.
      let op = activeButton.offsetParent as HTMLElement | null
      while (op && op !== nav && nav.contains(op)) {
        top += op.offsetTop
        left += op.offsetLeft
        op = op.offsetParent as HTMLElement | null
      }

      setIndicatorStyle({
        top,
        left,
        width: activeButton.offsetWidth,
        height: activeButton.offsetHeight,
        opacity: 1
      })

      // Enable animation after first position is set
      if (!shouldAnimate) {
        requestAnimationFrame(() => {
          setShouldAnimate(true)
        })
      }
    }

    // Check if expandedItems changed (submenu opened/closed)
    const expandedChanged = prevExpandedRef.current.size !== expandedItems.size ||
      [...expandedItems].some(id => !prevExpandedRef.current.has(id))
    prevExpandedRef.current = new Set(expandedItems)

    // Check if collapsed state changed (sidebar width transition)
    const collapseChanged = prevCollapsedRef.current !== isCollapsed
    prevCollapsedRef.current = isCollapsed

    let rafId: number
    let running = true

    if (expandedChanged || collapseChanged) {
      // Continuously update position during CSS transition using rAF loop
      const startTime = performance.now()
      const animate = () => {
        if (!running) return
        updateIndicator()
        // Keep animating for 260ms (duration of CSS transition)
        if (performance.now() - startTime < 260) {
          rafId = requestAnimationFrame(animate)
        }
      }
      rafId = requestAnimationFrame(animate)
    } else {
      // Normal update
      rafId = requestAnimationFrame(updateIndicator)
    }

    return () => {
      running = false
      cancelAnimationFrame(rafId)
    }
  }, [value, open, mode, expandedItems, sections, shouldAnimate, isCollapsed, density, width, hoverEffect])

  const handleItemClick = (item: NavItem, event: ReactMouseEvent<HTMLElement>) => {
    if (event.defaultPrevented) return false
    const isLink = event.currentTarget.tagName === 'A'
    if (isLink && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return false

    // If item has children and no onClick, toggle expansion
    if (item.children && item.children.length > 0 && !item.onClick) {
      toggleExpanded(item.id)
      return true
    }

    if (isLink && (item.onClick || onNavigate)) event.preventDefault()
    if (item.onClick) {
      item.onClick()
    } else if (onNavigate) {
      onNavigate(item.id)
    }
    // Close drawer after navigation in drawer mode
    if (mode === 'drawer') {
      onClose?.()
    }
    return true
  }

  const searchConfig = useMemo(() => {
    if (search || onSearchClick || !showSearch || !showHeader) return search
    const destinations: NavItem[] = []
    function collect(items: NavItem[]) {
      for (const item of items) {
        if (('hidden' in item && item.hidden) || ('disabled' in item && item.disabled)) continue
        if (item.onClick || (!item.children?.length && (item.href || onNavigate))) destinations.push(item)
        if (item.children) collect(item.children)
      }
    }
    sections.forEach(section => collect(section.items))
    if (bottomItems) collect(bottomItems)
    if (!destinations.length) return undefined
    return {
      items: destinations,
      onSelect(id: string) {
        const item = destinations.find(entry => entry.id === id)
        if (!item) return
        if (item.onClick) item.onClick()
        else if (onNavigate) onNavigate(id)
        else if (item.href) window.location.assign(item.href)
        if (mode === 'drawer') onClose?.()
        setMobileMenuOpen(false)
      },
    }
  }, [search, onSearchClick, showSearch, showHeader, sections, bottomItems, onNavigate, mode, onClose])

  // Check if any child is active (for parent highlight)
  const isChildActive = (item: NavItem): boolean => {
    if (!item.children) return false
    return item.children.some(child => child.id === value || isChildActive(child))
  }

  // Resolved accent color (use CSS variable if not provided)
  const resolvedAccentColor = accentColor || 'var(--active-color, var(--brand-text))'
  const compact = density === 'compact'
  const sectionGap = isCollapsed ? 0 : compact ? '0.75rem' : '1.25rem'
  const headingGap = compact ? '0.25rem' : '0.5rem'
  const rowGap = isCollapsed ? 2 : compact ? '0.125rem' : '0.25rem'
  function submenuBorder(item: NavItem) {
    const visible = item.showSubmenuLine ?? showSubmenuLine
    return `1px solid ${visible ? 'var(--border-color)' : 'transparent'}`
  }

  function rowColor(active: boolean, hovered: boolean, nested = false) {
    if (active) return resolvedAccentColor
    if (hoverEffect === 'highlight') return hovered ? resolvedAccentColor : 'var(--text-secondary)'
    return nested && (!hovered || hoverEffect === 'none') ? 'var(--text-secondary)' : 'var(--text-primary)'
  }

  function rowBackground(active: boolean, hovered: boolean, sliding = false) {
    if (hoverEffect === 'bg' && (active ? !sliding : hovered)) return 'var(--bg-tertiary)'
    if (hoverEffect === 'dot' && hovered && !active) return 'var(--bg-subtle, var(--bg-tertiary))'
    return 'transparent'
  }

  function rowIndicator(active: boolean, hovered: boolean) {
    if ((!active && !hovered) || (hoverEffect !== 'border-left' && hoverEffect !== 'dot')) return null
    return <span aria-hidden="true" data-slot="sidebar-row-indicator" data-effect={hoverEffect}
      style={{ backgroundColor: active ? resolvedAccentColor : 'var(--text-muted)' }} />
  }

  // Count all visible children recursively (for max-height animation)
  const countVisibleChildren = (item: NavItem): number => {
    if (!item.children) return 0
    return item.children.reduce((count, child) => {
      return count + 1 + (expandedItems.has(child.id) ? countVisibleChildren(child) : 0)
    }, 0)
  }

  // Recursive nav item renderer
  const renderNavItem = (item: NavItem, depth: number = 0) => {
    const isActive = value === item.id
    const hasChildren = item.children && item.children.length > 0
    const href = hasChildren ? undefined : item.href
    const Trigger = href ? 'a' : 'button'
    const isExpanded = expandedItems.has(item.id)
    const disclosure = hasChildren && !item.onClick && !isCollapsed
    const childrenId = `${sidebarId}-items-${encodeURIComponent(item.id)}`
    const hasActiveChild = isChildActive(item)
    const isTopLevel = depth === 0
    const isHovered = hoveredId === item.id
    const activeOrChild = isActive || hasActiveChild

    const itemPadding = compact
      ? (isTopLevel ? '0.4375rem 0.625rem' : '0.3125rem 0.5rem')
      : (isTopLevel ? '0.75rem' : '0.5rem 0.75rem')
    const itemGap = compact ? '0.5rem' : '0.75rem'

    return (
      <div key={item.id}>
        <Trigger
          href={href}
          type={href ? undefined : 'button'}
          ref={(el: HTMLElement | null) => {
            if (el) buttonRefs.current.set(item.id, el)
            else buttonRefs.current.delete(item.id)
          }}
          onClick={event => handleItemClick(item, event)}
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId(null)}
          title={isCollapsed ? item.label : undefined}
          aria-label={isCollapsed ? item.label : undefined}
          aria-current={isActive ? 'page' : undefined}
          aria-expanded={disclosure ? isExpanded : undefined}
          aria-controls={disclosure ? childrenId : undefined}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : undefined,
            gap: isCollapsed ? 0 : itemGap,
            width: '100%',
            boxSizing: 'border-box',
            padding: isCollapsed ? 0 : itemPadding,
            ...(isCollapsed && { width: 40, height: 40, marginInline: 'auto' }),
            backgroundColor: rowBackground(isActive, isHovered, true),
            border: 'none',
            borderRadius: hoverEffect === 'border-left'
              ? 0
              : (isTopLevel ? 'var(--radius-md)' : 'var(--radius-sm)'),
            color: rowColor(isActive, isHovered, !isTopLevel),
            fontSize: isTopLevel ? '0.8125rem' : '0.8rem',
            fontWeight: isActive || hasActiveChild ? 500 : 400,
            cursor: 'pointer',
            textAlign: 'start',
            textDecoration: 'none',
            position: 'relative',
            zIndex: 1,
            transition: 'color 0.15s ease, background-color 0.15s ease'
          }}
        >
          {rowIndicator(activeOrChild, isHovered)}
          {item.icon && (
            <span aria-hidden="true" style={{
              fontSize: isTopLevel ? (compact ? 18 : 20) : (compact ? 14 : 16),
              display: 'flex',
              flexShrink: 0
            }}>{item.icon}</span>
          )}
          {!isCollapsed && (
            <span style={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textAlign: 'start'
            }}>{item.label}</span>
          )}
          {!isCollapsed && item.badge !== undefined && item.badge !== 0 && (
            <span data-sidebar-count="" style={item.badgeColor ? {backgroundColor:item.badgeColor, color:'white'} : undefined}>
              {item.badge}
            </span>
          )}
          {!isCollapsed && hasChildren && (
            <span style={{
              display: 'flex',
              alignItems: 'center',
              color: 'var(--text-muted)',
              transition: 'transform 0.2s ease',
              transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)'
            }}>
              <ChevronDown20Regular />
            </span>
          )}
        </Trigger>

        {/* Children (recursive) */}
        {hasChildren && !isCollapsed && (
          <div id={childrenId} aria-hidden={isExpanded ? undefined : true} ref={group => { if (group) group.inert = !isExpanded }} style={{
            display: 'flex',
            flexDirection: 'column',
            gap: rowGap,
            overflow: 'hidden',
            maxHeight: isExpanded ? `${countVisibleChildren(item) * 44}px` : '0px',
            opacity: isExpanded ? 1 : 0,
            transition: 'max-height 0.25s ease, opacity 0.2s ease',
            borderInlineStart: submenuBorder(item),
            marginInlineStart: 'calc(0.75rem - 1px)',
            marginTop: isExpanded ? rowGap : 0
          }}>
            {item.children!.map(child => renderNavItem(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  // Recursive mobile nav item renderer (closes menu on click)
  const renderMobileNavItem = (item: NavItem, depth: number = 0): ReactNode => {
    const isActive = value === item.id
    const hasChildren = item.children && item.children.length > 0
    const href = hasChildren ? undefined : item.href
    const Trigger = href ? 'a' : 'button'
    const isExpanded = expandedItems.has(item.id)
    const isTopLevel = depth === 0
    const childrenId = `${sidebarId}-mobile-items-${encodeURIComponent(item.id)}`

    return (
      <div key={item.id}>
        <Trigger
          href={href}
          type={href ? undefined : 'button'}
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId(null)}
          aria-current={isActive ? 'page' : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-controls={hasChildren && isExpanded ? childrenId : undefined}
          onClick={event => {
            if (hasChildren) {
              toggleExpanded(item.id)
            } else if (handleItemClick(item, event)) {
              setMobileMenuOpen(false)
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            width: '100%',
            boxSizing: 'border-box',
            padding: isTopLevel ? '0.75rem' : '0.5rem 0.75rem',
            position: 'relative',
            backgroundColor: rowBackground(isActive, hoveredId === item.id),
            border: 'none',
            borderRadius: isTopLevel ? 'var(--radius-md)' : 'var(--radius-sm)',
            color: rowColor(isActive, hoveredId === item.id, !isTopLevel),
            fontSize: isTopLevel ? '0.875rem' : '0.8rem',
            fontWeight: isActive ? 500 : 400,
            cursor: 'pointer',
            textAlign: 'start',
            textDecoration: 'none'
          }}
        >
          {rowIndicator(isActive || isChildActive(item), hoveredId === item.id)}
          {item.icon && <span aria-hidden="true" style={{ fontSize: isTopLevel ? 20 : 16, display: 'flex', flexShrink: 0 }}>{item.icon}</span>}
          <span style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'start'
          }}>{item.label}</span>
          {item.badge !== undefined && item.badge !== 0 && (
            <span data-sidebar-count="" style={item.badgeColor ? {backgroundColor:item.badgeColor, color:'white'} : undefined}>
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
        {hasChildren && isExpanded && (
          <div id={childrenId} style={{ display: 'grid', gap: rowGap, borderInlineStart: submenuBorder(item), marginInlineStart: 'calc(1rem - 1px)', marginTop: rowGap }}>
            {item.children!.map(child => renderMobileNavItem(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  // Don't render in drawer mode if not open
  if (mode === 'drawer' && !open) return null

  const borderRadius = mode === 'drawer' && rounded
    ? position === 'right'
      ? 'var(--radius-lg) 0 0 var(--radius-lg)'
      : '0 var(--radius-lg) var(--radius-lg) 0'
    : 0

  const panelPadding = isMobile ? '1rem' : '1.5rem'
  const panelGutter = isCollapsed ? '0.25rem' : '0.75rem'

  const sidebarContent = (
    <aside
      data-sidebar-icon-rail={isCollapsed || undefined}
      ref={mode === 'drawer' ? drawerLayer.dialogRef : undefined}
      role={mode === 'drawer' ? 'dialog' : undefined}
      aria-modal={mode === 'drawer' ? true : undefined}
      aria-label={mode === 'drawer' ? 'Navigation menu' : undefined}
      tabIndex={mode === 'drawer' ? -1 : undefined}
      style={{
      width: responsiveWidth,
      minWidth: 0,
      maxWidth: '100vw',
      boxSizing: 'border-box',
      ...(height === '100%' ? { alignSelf: 'stretch' } : { height }),
      backgroundColor: mode === 'inline' && background === 'transparent' ? 'transparent' : 'var(--bg-secondary)',
      ...{ '--field-surface': 'var(--bg-tertiary)' },
      display: 'flex',
      flexDirection: 'column',
      paddingInline: navigationEdgeToEdge ? 0 : panelGutter,
      paddingBlockStart: navigationEdgeToEdge ? 0 : isCollapsed ? 0 : panelPadding,
      paddingBlockEnd: navigationEdgeToEdge ? 0 : account || (footerContent != null && !isCollapsed) ? 0 : isCollapsed ? '0.375rem' : panelPadding,
      flexShrink: 0,
      overflowY: 'auto',
      overflowX: 'hidden',
      transition: 'width 0.2s ease, min-width 0.2s ease, padding 0.2s ease',
      ...(mode === 'drawer' ? {
        position: 'fixed',
        top: 0,
        bottom: 0,
        [position]: 0,
        zIndex: drawerPanelLayer,
        borderRadius,
        boxShadow: position === 'right'
          ? '-8px 0 32px rgba(0, 0, 0, 0.4)'
          : '8px 0 32px rgba(0, 0, 0, 0.4)',
        animation: `var(--forge-motion-animation, slideIn${position === 'right' ? 'Right' : 'Left'} 0.25s ease-out)`
      } : {
        position: 'relative'
      })
    }}>
      {mode === 'drawer' && onClose && (
        <Button size="icon" variant="ghost"
          type="button"
          icon={<Dismiss20Regular />}
          aria-label="Close navigation menu"
          onClick={drawerLayer.dismiss}
          style={{ alignSelf: 'flex-end', flexShrink: 0 }}
        />
      )}
      {/* Logo + Collapse Toggle */}
      {showHeader && (teamSwitcher || logo || compactLogo || collapsible) && (
        <div data-slot="sidebar-sections-header" style={{
          display: 'flex',
          flexDirection: isCollapsed ? 'column' : 'row',
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          gap: isCollapsed ? 0 : '0.5rem',
          marginBottom: isCollapsed ? 2 : '1.75rem',
          marginInlineStart: isCollapsed || teamSwitcher ? 0 : 15,
          color: 'var(--text-primary)'
        }}>
          {teamSwitcher && <SidebarTeamSwitcher config={teamSwitcher} compact={isCollapsed} />}
          {!teamSwitcher && (isCollapsed ? compactLogo : logo) && <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, maxWidth: '100%' }}>{isCollapsed ? compactLogo : logo}</div>}
          {collapsible && showCollapseControl && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
              aria-controls={`${sidebarId}-navigation`}
              style={{
                marginInlineStart: isCollapsed ? undefined : 'auto',
                width: isCollapsed ? 40 : 28,
                height: isCollapsed ? 40 : 28,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.15s ease, color 0.15s ease',
                flexShrink: 0
              }}
            >
              <ChevronDown20Regular style={{
                width: isCollapsed ? 20 : undefined,
                height: isCollapsed ? 20 : undefined,
                transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(90deg)',
                transition: 'transform 0.2s ease'
              }} />
            </button>
          )}
        </div>
      )}

      {/* Header Content */}
      <SidebarHeaderContent compact={isCollapsed} compactChildren={compactHeaderContent} gapAfter={headerContentGap}>{headerContent}</SidebarHeaderContent>

      {/* Search button */}
      {showHeader && showSearch && (searchConfig || onSearchClick) && (
        <div style={{ marginBottom: isCollapsed ? 0 : '1.5rem', flexShrink: 0, alignSelf: isCollapsed ? 'center' : 'stretch' }}>
          <SidebarSearch config={searchConfig} compact={isCollapsed} placeholder={searchPlaceholder} shortcut={searchShortcut} onSearchClick={onSearchClick} />
        </div>
      )}

      {/* Navigation */}
      <nav id={`${sidebarId}-navigation`} aria-label="Sidebar" ref={navRef} style={{
        display: 'flex', flexDirection: 'column', gap: sectionGap, position: 'relative',
        flex: '1 1 0%', minHeight: 0, overflowY: 'auto', overflowX: 'hidden',
        ...(navigationEdgeToEdge ? {
          padding: 'var(--spacing-xs) var(--spacing-sm) var(--spacing-lg)',
          scrollbarWidth: 'thin' as const,
          scrollbarColor: 'var(--border-color) transparent'
        } : {}),
      }}>
        {hoverEffect === 'bg' && indicatorStyle.width > 0 && (
          <div
            style={{
              position: 'absolute',
              left: indicatorStyle.left,
              top: indicatorStyle.top,
              width: indicatorStyle.width,
              height: indicatorStyle.height,
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-sm)',
              transition: shouldAnimate ? 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
              opacity: indicatorStyle.opacity,
              zIndex: 0,
              pointerEvents: 'none'
            }}
          />
        )}

        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex} style={{ flexShrink: 0 }}>
            {section.title && !isCollapsed && (
              <div style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: headingGap,
                paddingInlineStart: '0.75rem'
              }}>
                {section.title}
              </div>
            )}
            {isCollapsed && sectionIndex > 0 && (
              <div aria-hidden="true" data-slot="sidebar-rail-separator" />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: rowGap }}>
              {section.items.map(item => renderNavItem(item, 0))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom items */}
      {bottomItems && bottomItems.length > 0 && (
        <div style={{ marginBottom: isCollapsed ? 0 : '1rem', display: 'grid', gap: rowGap, flexShrink: 0 }}>
          {bottomItems.map(item => {
            const isActive = value === item.id
            const href = item.children?.length ? undefined : item.href
            const Trigger = href ? 'a' : 'button'

            return (
              <Trigger
                key={item.id}
                href={href}
                type={href ? undefined : 'button'}
                onClick={event => handleItemClick(item, event)}
                onMouseEnter={() => setHoveredId(`bottom-${item.id}`)}
                onMouseLeave={() => setHoveredId(null)}
                title={isCollapsed ? item.label : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isCollapsed ? 'center' : undefined,
                  gap: isCollapsed ? 0 : compact ? '0.5rem' : '0.75rem',
                  width: '100%',
                  padding: isCollapsed ? 0 : compact ? '0.4375rem 0.625rem' : '0.75rem',
                  ...(isCollapsed && { width: 40, height: 40, marginInline: 'auto' }),
                  position: 'relative',
                  boxSizing: 'border-box',
                  backgroundColor: rowBackground(isActive, hoveredId === `bottom-${item.id}`),
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  color: rowColor(isActive, hoveredId === `bottom-${item.id}`),
                  fontSize: '0.8125rem',
                  fontWeight: isActive ? 500 : 400,
                  cursor: 'pointer',
                  textAlign: 'start',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                {rowIndicator(isActive, hoveredId === `bottom-${item.id}`)}
                {item.icon && <span aria-hidden="true" style={{ fontSize: 20, display: 'flex' }}>{item.icon}</span>}
                {!isCollapsed && <span>{item.label}</span>}
              </Trigger>
            )
          })}
        </div>
      )}

      {/* Footer */}
      {(account || (footerContent != null && !isCollapsed)) && (
        <div style={{ flexShrink: 0, marginInline: `calc(-1 * ${panelGutter})` }}>
          <SidebarChromeFooter account={account} compact={isCollapsed}>{footerContent}</SidebarChromeFooter>
        </div>
      )}

      {/* Resize handle */}
      {resizable && !isCollapsed && mode !== 'drawer' && (
        <div
          role="separator"
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-controls={`${sidebarId}-navigation`}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          aria-valuenow={Math.min(maxWidth, Math.max(minWidth, width))}
          tabIndex={0}
          onKeyDown={event => {
            const widths: Record<string, number> = {
              ArrowLeft: width - 10, ArrowRight: width + 10, Home: minWidth, End: maxWidth
            }
            const nextWidth = widths[event.key]
            if (nextWidth === undefined) return
            event.preventDefault()
            const boundedWidth = Math.min(maxWidth, Math.max(minWidth, nextWidth))
            setCurrentWidth(boundedWidth)
            onWidthChange?.(boundedWidth)
          }}
          onMouseDown={startResize}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: 4,
            cursor: 'col-resize',
            backgroundColor: 'transparent',
            transition: 'background-color 0.15s ease',
            zIndex: 2
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--brand-primary)'
          }}
          onMouseLeave={(e) => {
            if (!isResizing.current) {
              (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent'
            }
          }}
        />
      )}
    </aside>
  )

  // Drawer mode: wrap with overlay
  if (mode === 'drawer') {
    return (
      <ModalLayerContext.Provider value={drawerLayer.id}>
        <div ref={attachContainer}>
          <div ref={drawerLayer.boundaryRef} style={{ display: 'contents' }}>
            <div
              onClick={onClose ? drawerLayer.dismiss : undefined}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: drawerBackdropLayer,
                animation: 'var(--forge-motion-animation, fadeIn 0.2s ease-out)'
              }}
            />
            {sidebarContent}
          </div>
        </div>
      </ModalLayerContext.Provider>
    )
  }

  // Inline mode with responsive mobile detection
  // Mobile mode with existing navbar: don't render sidebar, navbar handles menu
  if (isResponsiveMobile && navigation.hasNavbar && mode === 'inline') {
    return <div ref={attachContainer} style={{ display: 'none' }} />
  }

  // Mobile mode without navbar: render mobile navbar + drawer
  if (isStandaloneMobile) {
    return (
      <div
        ref={attachContainer}
        style={{ width: '100%' }}
      >
        {/* Mobile navbar with logo and burger */}
        <nav style={{
          position: 'sticky',
          top: 0,
          left: 0,
          right: 0,
          height: 64,
          backgroundColor: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1rem',
          zIndex: Z_INDEX.sticky
        }}>
          {/* Logo */}
          {logo && (
            <div style={{ color: 'var(--text-primary)' }}>
              {logo}
            </div>
          )}

          {/* Menu button on the right */}
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
            className="interactive-icon"
            style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: 'auto'
            }}
          >
            <Navigation20Regular />
          </button>
        </nav>

        {/* Drawer menu */}
        {mobileMenuOpen && (
          <ModalLayerContext.Provider value={mobileLayer.id}>
          <div ref={mobileLayer.boundaryRef} style={{ display: 'contents' }}>
            {/* Overlay */}
            <div
              onClick={mobileLayer.dismiss}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: drawerBackdropLayer,
                animation: 'var(--forge-motion-animation, fadeIn 0.2s ease-out)'
              }}
            />
            {/* Drawer panel */}
            <section
              ref={mobileLayer.dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={mobileMenuTitleId}
              tabIndex={-1}
              style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 280,
              maxWidth: '80vw',
              backgroundColor: 'var(--bg-secondary)',
              zIndex: drawerPanelLayer,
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
                <span id={mobileMenuTitleId} style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}>
                  Menu
                </span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={mobileLayer.dismiss}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Dismiss20Regular />
                </button>
              </div>

              {showHeader && teamSwitcher && <div style={{ padding: '0.75rem' }}><SidebarTeamSwitcher config={teamSwitcher} compact={false} /></div>}
              <SidebarHeaderContent gapAfter={headerContentGap}>{headerContent}</SidebarHeaderContent>
              {showHeader && showSearch && (searchConfig || onSearchClick) && (
                <div style={{ padding: '0.75rem 1rem' }}>
                  <SidebarSearch config={searchConfig} placeholder={searchPlaceholder} shortcut={searchShortcut} onSearchClick={onSearchClick} />
                </div>
              )}

              {/* Items */}
              <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '0.75rem' }}>
                {sections.map((section, sectionIndex) => (
                  <div key={sectionIndex} style={{ marginBlockEnd: sectionIndex < sections.length - 1 ? sectionGap : undefined }}>
                    {section.title && (
                      <div style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        marginBottom: headingGap,
                        paddingInlineStart: '0.75rem'
                      }}>
                        {section.title}
                      </div>
                    )}
                    <div style={{ display: 'grid', gap: rowGap }}>{section.items.map(item => renderMobileNavItem(item, 0))}</div>
                  </div>
                ))}
              </div>
              <SidebarChromeFooter account={account} compact={false}>{footerContent}</SidebarChromeFooter>
            </section>
          </div>
          </ModalLayerContext.Provider>
        )}
      </div>
    )
  }

  // Inline mode (desktop): return the sidebar with ref wrapper
  return (
    <div ref={attachContainer} style={{ display: 'contents' }}>
      {sidebarContent}
    </div>
  )
})

// SHEET (Slide-in panel from side)
type SheetSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

const SHEET_SIZES: Record<SheetSize, number | string> = {
  sm: 360,
  md: 440,
  lg: 560,
  xl: 720,
  full: '100vw'
}

export interface SheetProps extends DialogSurfaceProps, DialogDismissProps, PanelPresentationProps {
  // Appearance
  /** Edge for a configured sheet. @default 'right' */
  position?: 'left' | 'right'
  /** Width preset when width is omitted. @default 'md' */
  size?: SheetSize
  // Header
  title?: string
  subtitle?: string
  icon?: ReactNode
  headerAction?: ReactNode
  // Content
  children?: ReactNode
  // Footer
  footer?: ReactNode
  // Options
  /** Show the backdrop. @default true */
  showOverlay?: boolean
  /** Dismiss when the backdrop is pressed. @default true */
  closeOnOverlayClick?: boolean
  /** Dismiss with Escape. @default true */
  closeOnEscape?: boolean
  /** Show the built-in close control when dismissAction is omitted. @default true */
  showCloseButton?: boolean
}

export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet({
  position = 'right',
  size = 'md',
  width,
  variant = 'docked',
  closePosition,
  titlePosition,
  title,
  subtitle,
  icon,
  headerAction,
  children,
  footer,
  showOverlay = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  dismissAction = showCloseButton ? 'header' : 'none',
  dismissLabel,
  ...surface
}, ref) {
  const { open, close, initialFocusRef, panel } = useDialogSurface(surface)
  const isMobile = useIsMobile()
  const responsiveOverride = useResponsiveOverride()
  const isInPreview = responsiveOverride !== null
  const [isVisible, setIsVisible] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [hasEntered, setHasEntered] = useState(false)
  const titleId = useId()
  const subtitleId = useId()
  const closeTimer = useRef<number | null>(null)

  // Handle open/close with animations
  useEffect(() => {
    if (open) {
      setIsVisible(true)
      setIsClosing(false)
      setHasEntered(false)
      // Trigger slide-in after mount
      let enterFrame = 0
      const mountFrame = requestAnimationFrame(() => {
        enterFrame = requestAnimationFrame(() => {
          setHasEntered(true)
        })
      })
      return () => {
        cancelAnimationFrame(mountFrame)
        cancelAnimationFrame(enterFrame)
        if (closeTimer.current !== null) {
          window.clearTimeout(closeTimer.current)
          closeTimer.current = null
        }
      }
    } else if (isVisible) {
      setIsClosing(true)
      setHasEntered(false)
      const timer = setTimeout(() => {
        setIsVisible(false)
        setIsClosing(false)
      }, 300) // Match animation duration
      return () => clearTimeout(timer)
    }
  }, [open])

  // Close handler with animation
  const handleClose = () => {
    if (!open || isClosing || closeTimer.current !== null) return
    if (surface.onOpenChange) {
      close()
      return
    }
    setIsClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      close()
    }, 300)
  }

  const sheetLayer = useModalLayer<HTMLDivElement>({
    open: isVisible && !isInPreview,
    onClose: handleClose,
    closeOnEscape: open && !isClosing && closeOnEscape,
    initialFocus: initialFocusRef
  }, ref)
  const dismissSheet = isInPreview ? handleClose : sheetLayer.dismiss

  if (!isVisible) return null

  const fullUnit = isInPreview ? '100%' : '100vw'
  const headerLayout = closePosition || titlePosition
  const floating = variant === 'floating'
  const gutter = floating ? '.75rem' : '0px'
  const sheetWidth = width ?? (size === 'full' ? fullUnit : isMobile ? `calc(${fullUnit} - 24px)` : SHEET_SIZES[size])
  const isFullWidth = !floating && (sheetWidth === '100%' || sheetWidth === '100vw')
  const borderRadius = floating ? 'var(--radius-md)' : isFullWidth ? 0 : position === 'right' ? 'var(--radius-lg) 0 0 var(--radius-lg)' : '0 var(--radius-lg) var(--radius-lg) 0'
  const gutterX = isMobile ? '1.25rem' : '1.75rem'
  const bodyInset = headerLayout ? 'var(--panel-content-inset)' : gutterX
  const titleInset = headerLayout ? 'var(--panel-title-inset)' : gutterX
  const closeInset = headerLayout ? 'var(--panel-header-right)' : gutterX
  const headerPadding = `${isMobile ? '1.25rem' : '1.5rem'} ${closeInset} ${isMobile ? '0.75rem' : '1rem'} ${titleInset}`
  const contentPadding = `0.5rem ${bodyInset} ${isMobile ? '1.25rem' : '1.5rem'}`
  const footerPadding = `${isMobile ? '1rem' : '1.25rem'} ${bodyInset}`

  const sheetContent = (
    <div ref={sheetLayer.boundaryRef} style={{ display: 'contents' }}>
      {showOverlay && (
        <div
          onClick={closeOnOverlayClick ? dismissSheet : undefined}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            zIndex: drawerBackdropLayer,
            cursor: closeOnOverlayClick ? 'pointer' : 'default',
            opacity: hasEntered && !isClosing ? 1 : 0,
            transition: 'opacity 0.3s ease'
          }}
        />
      )}

      <div
        {...panel}
        ref={sheetLayer.attachDialog}
        role="dialog"
        data-variant={variant}
        {...panelHeaderAttributes(closePosition, titlePosition)}
        aria-modal="true"
        aria-label={panel['aria-label'] ?? (title ? undefined : 'Sheet')}
        aria-labelledby={panel['aria-labelledby'] ?? (title && !panel['aria-label'] ? titleId : undefined)}
        aria-describedby={panel['aria-describedby'] ?? (subtitle ? subtitleId : undefined)}
        tabIndex={-1}
        onKeyDown={isInPreview && closeOnEscape ? event => {
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.stopPropagation()
            handleClose()
          }
        } : undefined}
        style={{
          position: 'fixed',
          top: gutter,
          bottom: gutter,
          [position]: gutter,
          width: sheetWidth,
          maxWidth: floating ? `calc(${fullUnit} - 2 * ${gutter})` : fullUnit,
          boxSizing: 'border-box',
          border: floating ? '1px solid var(--border-color)' : undefined,
          backgroundColor: 'var(--bg-secondary)',
          ...{ '--field-surface': 'var(--bg-tertiary)' },
          borderRadius,
          boxShadow: isFullWidth ? 'none' : position === 'right'
            ? '-12px 0 40px rgba(0, 0, 0, 0.5)'
            : '12px 0 40px rgba(0, 0, 0, 0.5)',
          zIndex: drawerPanelLayer,
          display: 'flex',
          flexDirection: 'column',
          transform: hasEntered && !isClosing
            ? 'translateX(0)'
            : `translateX(${position === 'right' ? `calc(100% + ${gutter})` : `calc(-100% - ${gutter})`})`,
          transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          ...panel.style
        }}
      >
        {/* Header */}
        {(title || subtitle || dismissAction === 'header' || headerAction) && (
          <div data-panel-configured-header=""
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: headerLayout ? 'wrap' : undefined,
              gap: '0.875rem',
              padding: headerPadding
            }}
          >
            <div style={{
              display: headerLayout ? 'flex' : 'contents',
              alignItems: 'center',
              justifyContent: 'left',
              flexBasis: '100%',
              minWidth: 0,
              gap: '0.875rem'
            }}>
              {/* Icon */}
              {icon && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-primary)',
                  flexShrink: 0,
                  fontSize: 28
                }}>
                  {icon}
                </div>
              )}

              {/* Title & Subtitle */}
              <div style={{ flex: headerLayout ? undefined : 1, minWidth: 0 }}>
                {title && (
                  <h2 id={titleId} style={{
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    margin: 0,
                    color: 'var(--text-primary)',
                    lineHeight: 1.3
                  }}>
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p id={subtitleId} style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-muted)',
                    margin: '0.125rem 0 0',
                    lineHeight: 1.4
                  }}>
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Header Action */}
            {headerAction}

            {/* Close Button */}
            {dismissAction === 'header' && (
              <button
                type="button"
                aria-label="Close sheet"
                data-panel-configured-close=""
                onClick={dismissSheet}
                className="interactive-icon"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background-color 0.15s ease, color 0.15s ease'
                }}
              >
                <Dismiss20Regular />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: contentPadding
          }}
        >
          <CardSurfaceContext.Provider value="secondary">{children}</CardSurfaceContext.Provider>
        </div>

        {/* Footer */}
        {(footer || dismissAction === 'footer') && (
          <DialogFooter inset padding={footerPadding}
            dismiss={dismissAction === 'footer' ? { label: dismissLabel, onDismiss: sheetLayer.dismiss } : undefined}>
            {footer}
          </DialogFooter>
        )}
      </div>
    </div>
  )

  if (isInPreview) return sheetContent
  return createPortal(
    <ModalLayerContext.Provider value={sheetLayer.id}>{sheetContent}</ModalLayerContext.Provider>,
    document.body
  )
})
