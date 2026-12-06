import { cloneElement, Fragment, isValidElement, useState, useRef, useEffect, useId, useMemo } from 'react'
import { createPortal } from 'react-dom'
import type { KeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import { Checkmark16Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { useOverlayTrigger } from '../hooks/useOverlayTrigger'
import { useModalPortal } from '../hooks/useModalLayer'
import { MenuSeparator } from '../primitives/contextMenuParts'
import '../styles/dropdown.css'
import '../styles/context-menu.css'

type MenuEdge = 'first' | 'last'

function menuItems(menu: HTMLElement) {
  return Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"]'))
}

function focusMenuEdge(menu: HTMLElement, edge: MenuEdge) {
  const items = menuItems(menu)
  const item = edge === 'first' ? items[0] : items[items.length - 1]
  const target = item ?? menu
  target.focus({ preventScroll: true })
}

function handleMenuKey(event: KeyboardEvent<HTMLDivElement>, dismiss: () => void) {
  if (event.defaultPrevented) return
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    dismiss()
    return
  }
  const items = menuItems(event.currentTarget)
  if (items.length === 0) return
  const active = items.indexOf(event.target as HTMLElement)
  let next: HTMLElement | undefined
  switch (event.key) {
    case 'Home':
      next = items[0]
      break
    case 'End':
      next = items[items.length - 1]
      break
    case 'ArrowDown':
      next = items[(active + 1) % items.length]
      break
    case 'ArrowUp':
      next = items[active < 0 ? items.length - 1 : (active - 1 + items.length) % items.length]
      break
    default: {
      if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.altKey || event.metaKey) return
      const letter = event.key.toLocaleLowerCase()
      next = [...items.slice(active + 1), ...items.slice(0, active + 1)]
        .find(item => item.dataset.menuLabel?.toLocaleLowerCase().startsWith(letter))
    }
  }
  if (!next) return
  event.preventDefault()
  event.stopPropagation()
  next.focus()
}

// TYPES
export interface DropdownItem {
  id: string
  label: string
  /** A boolean makes the item a checked menu choice. Update it in onClick. */
  checked?: boolean
  /** Navigational entries render native links, including modifier-click and context menu support. */
  href?: string
  icon?: ReactNode
  shortcut?: string  // Raccourci clavier (ex: "Ctrl+K")
  onClick?: () => void
  disabled?: boolean
  destructive?: boolean
  divider?: boolean
}

export interface DropdownCategory {
  label: string
  items: DropdownItem[]
}

// CONFIGURED DROPDOWN ITEMS
function ConfiguredMenuItem({ item, onSelect, menu = 'dropdown-menu' }: {
  item: DropdownItem
  onSelect: (selected: DropdownItem) => void
  menu?: 'dropdown-menu' | 'context-menu'
}) {
  if (item.divider) return <MenuSeparator menu={menu} />

  const Element = item.href && !item.disabled ? 'a' : 'button'
  return <Element
    href={Element === 'a' ? item.href : undefined}
    type={Element === 'button' ? 'button' : undefined}
    role={typeof item.checked === 'boolean' ? 'menuitemcheckbox' : 'menuitem'}
    aria-checked={item.checked}
    aria-disabled={item.disabled || undefined}
    data-slot={menu + (typeof item.checked === 'boolean' ? '-checkbox-item' : '-item')}
    data-variant={item.destructive ? 'destructive' : undefined}
    data-menu-label={item.label}
    tabIndex={-1}
    onClick={event => {
      if (item.href && (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)) return
      if (!item.disabled) onSelect(item)
    }}
    onMouseDown={event => { if (event.button === 0) event.preventDefault() }}>
    {item.icon}
    <span style={{ flex: 1 }}>{item.label}</span>
    {item.checked && <span data-slot={menu + '-checkbox-item-indicator'}><Checkmark16Regular aria-hidden="true" /></span>}
    {item.shortcut && <span data-slot={menu + '-shortcut'}>{item.shortcut}</span>}
  </Element>
}

// DROPDOWN (Action menu)
export interface DropdownMenuProps {
  trigger: ReactNode
  children?: never
  /** Stretch the trigger anchor to its parent width, useful in inspector footers. */
  fullWidth?: boolean
  items?: DropdownItem[]
  categories?: DropdownCategory[]
  /** Preferred opening side. Flips when there is more room on the opposite side. */
  side?: 'top' | 'bottom'
  align?: 'left' | 'right'
  width?: string | number
  openOnHover?: boolean
}

export function DropdownMenu({
  trigger,
  fullWidth = false,
  items,
  categories,
  align = 'left',
  side = 'bottom',
  width = 220,
  openOnHover = false
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const portalRef = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<MenuEdge | null>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const menuId = useId()
  const controlRef = useOverlayTrigger(triggerRef, menuRef, menuId, 'menu', open)
  const placement = useOverlayPosition(open, ref, menuRef, side, align, 4)
  // DialogContent hosts fixed children in the viewport. Sliding sheets transform
  // their surface, so their menus belong in the provider's registered overlay layer.
  const host = ref.current?.closest<HTMLElement>('dialog, [data-slot="dialog-content"], div[data-forge-reduce-motion]') ?? ref.current?.ownerDocument.body
  useModalPortal(open && !host?.closest('[role="dialog"], [role="alertdialog"]'), portalRef, () => dismiss(true))

  function isTriggerDisabled() {
    return controlRef.current?.matches(':disabled, [aria-disabled="true"]')
  }

  function dismiss(restoreFocus: boolean, action?: () => void) {
    clearTimeout(hoverTimer.current)
    pendingFocus.current = null
    if (restoreFocus) controlRef.current?.focus({ preventScroll: true })
    setOpen(false)
    action?.()
  }

  function openWithFocus(edge: MenuEdge) {
    if (isTriggerDisabled()) return
    if (menuRef.current) focusMenuEdge(menuRef.current, edge)
    else pendingFocus.current = edge
    setOpen(true)
  }

  function activate(event: ReactMouseEvent) {
    if (event.defaultPrevented || isTriggerDisabled() || !controlRef.current?.contains(event.target as Node)) return
    event.preventDefault()
    if (open && !openOnHover) dismiss(true)
    else openWithFocus('first')
  }

  // Press-based controls can consume the click before it reaches the wrapper.
  // Keep delegation for text, fragments and components that do not forward events.
  const triggerElement = isValidElement<{ onClick?: (event: ReactMouseEvent) => void }>(trigger)
    && typeof trigger.type !== 'string' && trigger.type !== Fragment
    ? cloneElement(trigger, { onClick: (event: ReactMouseEvent) => { trigger.props.onClick?.(event); activate(event) } })
    : trigger

  useBrowserLayoutEffect(() => {
    if (!open || !menuRef.current || !pendingFocus.current) return
    focusMenuEdge(menuRef.current, pendingFocus.current)
    pendingFocus.current = null
  }, [open])

  useEffect(() => () => clearTimeout(hoverTimer.current), [])

  // Close on outside click
  useEffect(() => {
    const wrapper = ref.current
    if (!open || !wrapper) return
    const owner = wrapper.ownerDocument
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (!wrapper.contains(target) && !menuRef.current?.contains(target)) setOpen(false)
    }
    owner.addEventListener('mousedown', handleClick)
    return () => owner.removeEventListener('mousedown', handleClick)
  }, [open])

  useEffect(() => {
    if (!open || !openOnHover) return
    const owner = ref.current?.ownerDocument
    const dismissHover = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        clearTimeout(hoverTimer.current)
        setOpen(false)
      }
    }
    owner?.addEventListener('keydown', dismissHover)
    return () => owner?.removeEventListener('keydown', dismissHover)
  }, [open, openOnHover])

  return (
    <div
      ref={ref}
      data-slot="dropdown-anchor"
      data-full-width={fullWidth || undefined}
      onMouseEnter={openOnHover ? () => {
        clearTimeout(hoverTimer.current)
        if (!isTriggerDisabled()) setOpen(true)
      } : undefined}
      onMouseLeave={openOnHover ? () => {
        hoverTimer.current = setTimeout(() => {
          if (!menuRef.current?.contains(ref.current?.ownerDocument.activeElement ?? null)) dismiss(false)
        }, 180)
      } : undefined}
    >
      <div
        ref={triggerRef}
        onMouseDown={event => {
          // WebKit can blur a focused menu item to the document body before
          // clicking the trigger. Keep focus here until the click toggles it.
          if (open && event.button === 0 && menuRef.current?.contains(event.currentTarget.ownerDocument.activeElement)) {
            event.preventDefault()
          }
        }}
        onClick={activate}
        onKeyDown={event => {
          const control = controlRef.current
          if (event.defaultPrevented || event.target !== control || isTriggerDisabled()) return
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            event.stopPropagation()
            openWithFocus(event.key === 'ArrowDown' ? 'first' : 'last')
          } else if (event.key === 'Escape' && open) {
            event.preventDefault()
            event.stopPropagation()
            dismiss(true)
          } else if (!control?.matches('button, input, summary') &&
            (event.key === ' ' || (event.key === 'Enter' && !control?.matches('a[href]')))) {
            event.preventDefault()
            if (!event.repeat) control?.click()
          }
        }}
        style={{ cursor: 'pointer' }}
      >
        {triggerElement}
      </div>

      {open && host && createPortal(
        <div ref={portalRef} dir={placement.direction} style={{
          position: 'fixed', left: placement.left, top: placement.top, width: placement.anchorWidth,
          zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.blocking})`,
        }}>
          <div
            ref={menuRef}
            data-side={placement.side}
            data-slot="dropdown-menu-content"
            id={menuId}
            role="menu"
            tabIndex={-1}
            onKeyDown={event => {
              if (event.key === 'Tab') dismiss(true)
              else handleMenuKey(event, () => dismiss(true))
            }}
            onBlur={event => {
              if (event.relatedTarget !== controlRef.current && !event.currentTarget.contains(event.relatedTarget)) dismiss(false)
            }}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width,
              minWidth: 0,
              maxWidth: 'calc(100vw - 1rem)',
              animation: 'var(--forge-motion-animation, scaleIn 0.15s ease-out)'
            }}
          >
            {items?.map(item => (
              <ConfiguredMenuItem key={item.id} item={item} onSelect={selected => {
                if (typeof selected.checked === 'boolean') selected.onClick?.()
                else dismiss(true, selected.onClick)
              }} />
            ))}

            {categories?.map((cat, idx) => (
              <Fragment key={cat.label}>
                {idx > 0 && <MenuSeparator menu="dropdown-menu" />}
                <div data-slot="dropdown-menu-group" role="group" aria-label={cat.label || undefined}>
                  {cat.label && <div data-slot="dropdown-menu-label" aria-hidden="true">{cat.label}</div>}
                  {cat.items.map(item => (
                    <ConfiguredMenuItem key={item.id} item={item} onSelect={selected => {
                      if (typeof selected.checked === 'boolean') selected.onClick?.()
                      else dismiss(true, selected.onClick)
                    }} />
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </div>, host
      )}
    </div>
  )
}

// CONTEXT MENU
export interface ContextMenuProps {
  items: DropdownItem[]
  x: number
  y: number
  onClose: () => void
  returnFocusTo?: HTMLElement | null
  /** Place the menu next to a trigger and render it outside the scrolling content. */
  anchor?: HTMLElement | null
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  /** Optional visible group title and accessible menu name. */
  label?: string
  initialFocus?: MenuEdge
}

export function ContextMenu({ items, x, y, onClose, returnFocusTo, anchor, side = 'bottom', align = 'end', label, initialFocus = 'first' }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const dismissed = useRef(false)
  const menuId = useId()
  const anchorRef = useMemo(() => ({ current: anchor ?? null }), [anchor])
  const position = useOverlayPosition(Boolean(anchor), anchorRef, ref, side, align, 4)
  useModalPortal(Boolean(anchor), ref, () => dismiss(true))

  function dismiss(restoreFocus: boolean, action?: () => void) {
    if (dismissed.current) return
    dismissed.current = true
    if (restoreFocus && opener.current?.isConnected) opener.current.focus({ preventScroll: true })
    try {
      action?.()
    } finally {
      onClose()
    }
  }

  useBrowserLayoutEffect(() => {
    const menu = ref.current
    if (!menu) return
    dismissed.current = false
    const active = menu.ownerDocument.activeElement
    if (!menu.contains(active)) {
      opener.current = returnFocusTo ?? (active instanceof HTMLElement ? active : null)
    }
    if (anchor) {
      anchor.setAttribute('aria-expanded', 'true')
      anchor.setAttribute('aria-controls', menuId)
    } else {
      const viewport = menu.ownerDocument.documentElement
      menu.style.left = `${Math.max(0, Math.min(x, viewport.clientWidth - menu.offsetWidth))}px`
      menu.style.top = `${Math.max(0, Math.min(y, viewport.clientHeight - menu.offsetHeight))}px`
    }
    focusMenuEdge(menu, initialFocus)
    return () => {
      if (anchor) {
        anchor.setAttribute('aria-expanded', 'false')
        anchor.removeAttribute('aria-controls')
      }
    }
  }, [x, y, returnFocusTo, anchor, menuId, initialFocus])

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node) && !anchor?.contains(event.target as Node)) dismiss(false)
    }
    const document = ref.current?.ownerDocument
    document?.addEventListener('mousedown', handleOutside)
    return () => document?.removeEventListener('mousedown', handleOutside)
  }, [onClose, anchor])

  const panel = (
    <div
      ref={ref}
      id={menuId}
      data-slot="context-menu-content"
      dir={anchor ? position.direction : undefined}
      role="menu"
      aria-label={label ?? 'Context menu'}
      tabIndex={-1}
      onClick={e => e.stopPropagation()}
      onKeyDown={event => {
        if (anchor && event.key === 'Tab') {
          // Resume native tab navigation from the trigger's position in the page.
          dismiss(true)
        } else handleMenuKey(event, () => dismiss(true))
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss(false)
      }}
      style={{
        position: 'fixed',
        top: anchor ? position.top : y,
        left: anchor ? position.left : x,
        textAlign: 'start',
        backgroundColor: 'var(--bg-dropdown)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-dropdown)',
        zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.blocking})`,
        padding: 6,
        minWidth: 'min(200px, calc(100vw - 1rem))',
        maxWidth: 'min(22rem, calc(100vw - 1rem))',
        maxHeight: 'calc(100dvh - 1rem)',
        boxSizing: 'border-box',
        overflowY: 'auto',
        animation: 'var(--forge-motion-animation, scaleIn 0.1s ease-out)'
      }}
    >
      {label && <div data-slot="context-menu-label" style={{ paddingInline: '.75rem' }}>{label}</div>}
      {items.map(item => <ConfiguredMenuItem key={item.id} item={item} menu="context-menu" onSelect={selected => dismiss(true, selected.onClick)} />)}
    </div>
  )
  if (!anchor) return panel
  const host = anchor.closest<HTMLElement>('div[data-forge-reduce-motion]') ?? anchor.ownerDocument.body
  return createPortal(panel, host)
}

// useContextMenu hook
export function useContextMenu() {
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null)
  const consumedPress = useRef(false)
  function cancelPress() {
    if (press.current) clearTimeout(press.current.timer)
    press.current = null
  }
  useEffect(() => cancelPress, [])
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    items: DropdownItem[]
    opener: HTMLElement | null
    anchor?: HTMLElement
    side?: ContextMenuProps['side']
    align?: ContextMenuProps['align']
    label?: string
    initialFocus?: MenuEdge
  } | null>(null)

  const showContextMenu = (event: React.MouseEvent | KeyboardEvent, items: DropdownItem[]) => {
    const target = event.currentTarget
    const opener = target instanceof HTMLElement && target.tabIndex >= 0 ? target : null
    if ('clientX' in event && (event.button === 2 || event.clientX || event.clientY)) {
      event.preventDefault()
      setContextMenu({ x: event.clientX, y: event.clientY, items, opener })
      return
    }
    if ('key' in event && event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return
    event.preventDefault()
    if ('key' in event) event.stopPropagation()
    const bounds = target.getBoundingClientRect()
    setContextMenu({ x: bounds.left, y: bounds.bottom, items, opener })
  }

  const hideContextMenu = () => setContextMenu(null)

  function getTriggerProps(items: DropdownItem[], options: Pick<ContextMenuProps, 'label' | 'side' | 'align'> & { openOnClick?: boolean } = {}) {
    function openButton(anchor: HTMLElement, initialFocus: MenuEdge = 'first') {
      setContextMenu({ x: 0, y: 0, items, opener: anchor, anchor, label: options.label, side: options.side, align: options.align, initialFocus })
    }
    return {
      tabIndex: 0,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': options.openOnClick ? false : undefined,
      ...(options.openOnClick && {
        onMouseDown(event: React.MouseEvent<HTMLElement>) {
          if (contextMenu?.anchor === event.currentTarget && event.button === 0) event.preventDefault()
        },
        onClick(event: React.MouseEvent<HTMLElement>) {
          if (event.defaultPrevented) return
          if (contextMenu?.anchor === event.currentTarget) { event.currentTarget.focus({ preventScroll: true }); hideContextMenu() }
          else openButton(event.currentTarget)
        },
      }),
      onContextMenu(event: React.MouseEvent<HTMLElement>) {
        cancelPress()
        if (options.openOnClick) {
          event.preventDefault()
          openButton(event.currentTarget)
        } else showContextMenu(event, items)
      },
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (options.openOnClick && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
          event.preventDefault()
          event.stopPropagation()
          openButton(event.currentTarget, event.key === 'ArrowUp' ? 'last' : 'first')
        } else showContextMenu(event, items)
      },
      onPointerDown(event: React.PointerEvent<HTMLElement>) {
        cancelPress()
        consumedPress.current = false
        if (!event.isPrimary || event.pointerType === 'mouse') return
        const { clientX: x, clientY: y, currentTarget: opener } = event
        const timer = setTimeout(() => {
          press.current = null
          consumedPress.current = true
          if (options.openOnClick) openButton(opener)
          else setContextMenu({ x, y, items, opener })
        }, 550)
        press.current = { timer, x, y }
      },
      onPointerMove(event: React.PointerEvent<HTMLElement>) {
        if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 10) cancelPress()
      },
      onPointerCancel: cancelPress,
      onPointerUp: cancelPress,
      onPointerLeave: cancelPress,
      onClickCapture(event: React.MouseEvent<HTMLElement>) {
        if (consumedPress.current) {
          event.preventDefault()
          event.stopPropagation()
          consumedPress.current = false
        }
      },
    }
  }

  const ContextMenuComponent = contextMenu ? (
    <ContextMenu
      x={contextMenu.x}
      y={contextMenu.y}
      items={contextMenu.items}
      returnFocusTo={contextMenu.opener}
      anchor={contextMenu.anchor}
      side={contextMenu.side}
      align={contextMenu.align}
      label={contextMenu.label}
      initialFocus={contextMenu.initialFocus}
      onClose={hideContextMenu}
    />
  ) : null

  return { showContextMenu, hideContextMenu, ContextMenuComponent, getTriggerProps }
}
