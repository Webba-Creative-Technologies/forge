import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Checkmark16Regular, ChevronLeft16Regular, ChevronRight16Regular, CircleSmall20Filled, Subtract16Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useModalPortal } from '../hooks/useModalLayer'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { HStack } from '../hooks/useResponsive'
import { Button } from './Button'
import { useDirection } from './Direction'
import { Text } from './Typography'
import { MenuSeparator } from '../primitives/contextMenuParts'
import '../styles/context-menu.css'

interface MenubarItemConfig {
  id: string
  label: string
  disabled?: boolean
  icon?: ReactNode
  /** Visible shortcut hint. Register the command's shortcut in the application. */
  shortcut?: string
}

export interface MenubarActionItem extends MenubarItemConfig {
  type?: 'action'
  onSelect: () => void
}

export interface MenubarCheckboxItem extends MenubarItemConfig {
  type: 'checkbox'
  checked: boolean | 'mixed'
  onCheckedChange: (checked: boolean) => void
}

export interface MenubarRadioItem extends MenubarItemConfig {
  type: 'radio'
  checked: boolean
  onSelect: () => void
}

export interface MenubarSubmenuItem extends MenubarItemConfig {
  type: 'submenu'
  items: readonly MenubarItem[]
}

export interface MenubarSeparator {
  id: string
  type: 'separator'
}

export type MenubarItem = MenubarActionItem | MenubarCheckboxItem | MenubarRadioItem | MenubarSubmenuItem | MenubarSeparator

export interface MenubarMenu {
  id: string
  label: string
  items: readonly MenubarItem[]
  disabled?: boolean
}

export interface MenubarProps {
  menus: readonly MenubarMenu[]
  'aria-label'?: string
  'aria-labelledby'?: string
  dir?: 'ltr' | 'rtl'
  className?: string
  style?: CSSProperties
}

type Edge = 'first' | 'last'
type FocusRequest = { key: string; edge: Edge }
type Direction = NonNullable<MenubarProps['dir']>

const portalTokens = [
  '--bg-active', '--bg-dropdown', '--bg-subtle', '--border-color', '--focus-ring',
  '--radius-md', '--shadow-popover', '--size-md', '--size-sm', '--spacing-xs',
  '--text-muted', '--text-primary', '--text-secondary',
]

function pathKey(path: readonly string[]) {
  return encodeURIComponent(JSON.stringify(path))
}

function menuLevels(menus: readonly MenubarMenu[], expanded: readonly string[]) {
  const levels: { path: string[]; items: readonly MenubarItem[] }[] = []
  let menu = menus.find(item => item.id === expanded[0])
  for (let index = 0; menu && !menu.disabled; index++) {
    levels.push({ path: expanded.slice(0, index + 1), items: menu.items })
    const submenu = menu.items.find(item => item.id === expanded[index + 1])
    menu = submenu?.type === 'submenu' ? submenu : undefined
  }
  return levels
}

function useMenuTypeahead() {
  const search = useRef({ text: '', time: 0 })
  return function nextMatch<T extends { label: string }>(items: readonly T[], active: number, event: KeyboardEvent): T | undefined {
    if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.altKey || event.metaKey) return
    const now = Date.now()
    const key = event.key.toLocaleLowerCase()
    const text = now - search.current.time < 700 ? search.current.text + key : key
    search.current = { text, time: now }
    const repeated = [...text].every(char => char === key)
    const prefix = repeated ? key : text
    const start = Math.max(0, active + (repeated ? 1 : 0))
    return [...items.slice(start), ...items.slice(0, start)].find(item => item.label.toLocaleLowerCase().startsWith(prefix))
  }
}

function consume(event: KeyboardEvent) {
  event.preventDefault()
  event.stopPropagation()
}

function focusMenuItem(target: HTMLElement, panel: HTMLElement) {
  target.focus({ preventScroll: true })
  const bounds = panel.getBoundingClientRect()
  const item = target.getBoundingClientRect()
  if (item.top < bounds.top) panel.scrollTop -= bounds.top - item.top
  else if (item.bottom > bounds.bottom) panel.scrollTop += item.bottom - bounds.bottom
}

interface MenuPanelProps {
  path: readonly string[]
  items: readonly MenubarItem[]
  expanded: readonly string[]
  focusRequest: FocusRequest | null
  direction: Direction
  nodes: Map<string, HTMLButtonElement>
  elementId: (path: readonly string[]) => string
  openMenu: (path: readonly string[], edge?: Edge) => void
  closeLevel: (path: readonly string[], restore?: boolean) => void
  moveRoot: (id: string, change: number, open: boolean) => void
  finish: (restore?: boolean) => void
}

function MenuPanel({
  path, items, expanded, focusRequest, direction, nodes, elementId,
  openMenu, closeLevel, moveRoot, finish,
}: MenuPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>()
  const nextMatch = useMenuTypeahead()
  const cancelHover = () => clearTimeout(hoverTimer.current)
  useEffect(() => () => clearTimeout(hoverTimer.current), [])
  const key = pathKey(path)
  const anchorRef = useRef({ get current() { return nodes.get(key) ?? null } }).current
  const side = path.length === 1 ? 'bottom' : direction === 'rtl' ? 'left' : 'right'
  const placement = useOverlayPosition(true, anchorRef, panelRef, side, 'start')
  const options = items.filter(item => item.type !== 'separator')

  useBrowserLayoutEffect(() => {
    const panel = panelRef.current
    if (focusRequest?.key !== key || !placement.ready || !panel) return
    const window = panel.ownerDocument.defaultView
    const frame = window?.requestAnimationFrame(() => {
      const choices = panel.querySelectorAll<HTMLButtonElement>('button[data-forge-menu-item]')
      const target = choices[focusRequest.edge === 'first' ? 0 : choices.length - 1] ?? panel
      focusMenuItem(target, panel)
    })
    return () => { if (frame !== undefined) window?.cancelAnimationFrame(frame) }
  }, [focusRequest, key, placement.ready])

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    cancelHover()
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    const target = event.target as HTMLElement
    const active = options.findIndex(item => nodes.get(pathKey([...path, item.id])) === target)
    const item = options[active]
    const submenuKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    if (event.key === 'Escape' || (path.length > 1 && event.key === (direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft'))) {
      consume(event)
      closeLevel(path)
      return
    }
    if (event.key === 'Tab') {
      // Return to the menubar's single tab stop before native Tab advances.
      finish(true)
      return
    }
    if (event.key === ' ' && (item?.type === 'checkbox' || item?.type === 'radio')) {
      consume(event)
      if (!item.disabled) {
        if (item.type === 'checkbox') item.onCheckedChange(item.checked !== true)
        else item.onSelect()
      }
      return
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      consume(event)
      if (event.key === submenuKey && item?.type === 'submenu' && !item.disabled) {
        openMenu([...path, item.id], 'first')
      } else {
        moveRoot(path[0], event.key === submenuKey ? 1 : -1, true)
      }
      return
    }
    let next
    if (event.key === 'ArrowDown') next = options[(active + 1) % options.length]
    else if (event.key === 'ArrowUp') next = options[active < 0 ? options.length - 1 : (active - 1 + options.length) % options.length]
    else if (event.key === 'Home') next = options[0]
    else if (event.key === 'End') next = options[options.length - 1]
    else next = nextMatch(options, active, event)
    if (next) {
      consume(event)
      const target = nodes.get(pathKey([...path, next.id]))
      if (target) focusMenuItem(target, event.currentTarget)
    }
  }

  return (
    <div ref={panelRef} role="menu" aria-labelledby={elementId(path)} id={`${elementId(path)}-menu`} tabIndex={-1}
      onKeyDown={handleKey} style={{
        position: 'fixed', top: placement.top, left: placement.left, visibility: placement.ready ? undefined : 'hidden',
        zIndex: `calc(var(--forge-modal-portal-z, ${Z_INDEX.dropdown}) + ${path.length - 1})`,
        width: 'max-content', minWidth: 'min(12rem, calc(100vw - 16px))', maxWidth: 'calc(100vw - 16px)',
        maxHeight: 'calc(100dvh - 16px)', overflowY: 'auto', boxSizing: 'border-box',
        backgroundColor: 'var(--bg-dropdown)', color: 'var(--text-primary)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)', padding: 'var(--spacing-xs)', boxShadow: 'var(--shadow-popover)',
      }}>
      {items.map(item => {
        if (item.type === 'separator') {
          return <MenuSeparator key={item.id} menu="menubar" />
        }
        const itemPath = [...path, item.id]
        const itemKey = pathKey(itemPath)
        const isSubmenu = item.type === 'submenu'
        const isExpanded = isSubmenu && expanded[path.length] === item.id
        const checked = item.type === 'radio' || item.type === 'checkbox' ? item.checked : undefined
        const role = item.type === 'radio' ? 'menuitemradio' : item.type === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'
        const CheckedIcon = item.type === 'radio' ? CircleSmall20Filled : Checkmark16Regular
        const Arrow = direction === 'rtl' ? ChevronLeft16Regular : ChevronRight16Regular
        return (
          <Button key={item.id} id={elementId(itemPath)} ref={element => {
            if (element) nodes.set(itemKey, element)
            else nodes.delete(itemKey)
          }} type="button" role={role} data-forge-menu-item="" aria-label={item.label} aria-disabled={item.disabled || undefined}
            aria-haspopup={isSubmenu ? 'menu' : undefined} aria-expanded={isExpanded || (isSubmenu ? false : undefined)}
            aria-controls={isExpanded ? `${elementId(itemPath)}-menu` : undefined}
            aria-checked={checked} tabIndex={-1} fullWidth compact variant="ghost" size="sm"
            onPointerEnter={event => {
              if (event.pointerType === 'touch') return
              cancelHover()
              const target = event.currentTarget
              // A short delay lets the pointer cross neighbouring rows on its way into a submenu.
              hoverTimer.current = setTimeout(() => {
                target.focus({ preventScroll: true })
                if (isSubmenu && !isExpanded && !item.disabled) openMenu(itemPath)
              }, 150)
            }}
            onPointerLeave={cancelHover}
            onFocus={() => {
              if (expanded.length > path.length && expanded[path.length] !== item.id) {
                closeLevel(expanded.slice(0, path.length + 1), false)
              }
            }}
            onClick={() => {
              cancelHover()
              if (item.disabled) return
              if (item.type === 'submenu') {
                openMenu(itemPath, 'first')
                return
              }
              finish(true)
              if (item.type === 'checkbox') item.onCheckedChange(item.checked !== true)
              else item.onSelect()
            }}
            style={{
              justifyContent: 'start', textAlign: 'start', minHeight: 'var(--size-md)', height: 'auto',
              ...(isExpanded && { backgroundColor: 'var(--bg-active)' }),
              ...(item.disabled && { opacity: 0.55, cursor: 'not-allowed' }),
              paddingBlock: 'var(--spacing-xs)', whiteSpace: 'normal', overflowWrap: 'anywhere',
            }}>
            <HStack as="span" inline gap="xs" fullWidth justify="between">
              <HStack as="span" inline gap="sm">
                {checked !== undefined && <span aria-hidden="true" style={{ width: '1rem', flexShrink: 0 }}>
                  {checked === true ? <CheckedIcon style={{ width: '100%', height: '1rem' }} /> : checked === 'mixed' ? <Subtract16Regular /> : null}
                </span>}
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                <Text as="span" size="sm" color="inherit">{item.label}</Text>
              </HStack>
              {item.shortcut && <Text as="span" size="xs" color="muted">{item.shortcut}</Text>}
              {isSubmenu && <Arrow aria-hidden="true" style={{ flexShrink: 0 }} />}
            </HStack>
          </Button>
        )
      })}
    </div>
  )
}

export function Menubar({ menus, dir, className, style, 'aria-label': label, 'aria-labelledby': labelledBy }: MenubarProps) {
  const id = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLButtonElement>()).current
  const nextMatch = useMenuTypeahead()
  const [rovingId, setRovingId] = useState<string>()
  const [expanded, setExpanded] = useState<readonly string[]>([])
  const [request, setRequest] = useState<FocusRequest | null>(null)
  const [direction, setDirection] = useState<Direction>(dir ?? 'ltr')
  const contextDirection = useDirection()
  const levels = menuLevels(menus, expanded)
  const open = levels.length > 0
  const tabId = menus.some(menu => menu.id === rovingId) ? rovingId : menus[0]?.id
  const elementId = (path: readonly string[]) => `${id}-${pathKey(path)}`

  function getDirection(): Direction {
    const wrapper = wrapperRef.current
    return dir ?? (wrapper && wrapper.ownerDocument.defaultView?.getComputedStyle(wrapper).direction === 'rtl' ? 'rtl' : 'ltr')
  }

  function openMenu(path: readonly string[], edge?: Edge) {
    setExpanded(path)
    setDirection(getDirection())
    setRequest(edge ? { key: pathKey(path), edge } : null)
    setRovingId(path[0])
  }

  function finish(restore = false) {
    if (restore) nodes.get(pathKey([expanded[0]]))?.focus({ preventScroll: true })
    setExpanded([])
    setRequest(null)
  }

  function closeLevel(path: readonly string[], restore = true) {
    if (restore) nodes.get(pathKey(path))?.focus({ preventScroll: true })
    setExpanded(path.slice(0, -1))
    setRequest(null)
  }

  function moveRoot(id: string, change: number, reveal: boolean) {
    const index = menus.findIndex(menu => menu.id === id)
    const next = menus[(index + change + menus.length) % menus.length]
    if (!next) return
    nodes.get(pathKey([next.id]))?.focus()
    if (reveal && !next.disabled) openMenu([next.id], 'first')
    else if (open) finish()
  }

  useModalPortal(open, overlayRef, () => {
    const level = levels[levels.length - 1]
    if (level) closeLevel(level.path)
  })

  useBrowserLayoutEffect(() => {
    if (open) setDirection(getDirection())
  }, [open, dir, contextDirection])

  useBrowserLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const overlay = overlayRef.current
    const view = wrapper?.ownerDocument.defaultView
    if (!wrapper || !overlay || !view) return
    const computed = view.getComputedStyle(wrapper)
    // Keep portalled panels in the same theme scope as the menubar.
    for (const token of portalTokens) {
      const value = computed.getPropertyValue(token)
      if (overlay.style.getPropertyValue(token) !== value) overlay.style.setProperty(token, value)
    }
    overlay.style.colorScheme = computed.colorScheme
    overlay.style.fontFamily = computed.fontFamily
  })

  useBrowserLayoutEffect(() => {
    if (expanded.length === levels.length) return
    const survivingPath = expanded.slice(0, levels.length)
    const opener = nodes.get(pathKey(survivingPath.length ? survivingPath : [tabId ?? '']))
    setExpanded(survivingPath)
    setRequest(null)
    if (opener && opener.ownerDocument.activeElement === opener.ownerDocument.body) opener.focus({ preventScroll: true })
  }, [expanded, levels.length, nodes, tabId])

  useEffect(() => {
    if (!open) return
    const document = wrapperRef.current?.ownerDocument
    function dismissOutside(event: Event) {
      const path = event.composedPath()
      const wrapper = wrapperRef.current
      const overlay = overlayRef.current
      if ((wrapper && path.includes(wrapper)) || (overlay && path.includes(overlay))) return
      setExpanded([])
      setRequest(null)
    }
    document?.addEventListener('pointerdown', dismissOutside, true)
    document?.addEventListener('focusin', dismissOutside, true)
    return () => {
      document?.removeEventListener('pointerdown', dismissOutside, true)
      document?.removeEventListener('focusin', dismissOutside, true)
    }
  }, [open])

  const portal = wrapperRef.current?.ownerDocument.body
  return (
    <div dir={dir} ref={wrapperRef} className={className} style={style}
      role="menubar" aria-label={label ?? (labelledBy ? undefined : 'Application menu')} aria-labelledby={labelledBy}>
      <HStack gap="xs" wrap>
        {menus.map((menu, index) => {
          const key = pathKey([menu.id])
          const expanded = open && levels[0].path[0] === menu.id
          return (
            <Button key={menu.id} ref={element => {
              if (element) nodes.set(key, element)
              else nodes.delete(key)
            }} id={elementId([menu.id])} type="button" role="menuitem" aria-haspopup="menu" aria-expanded={expanded}
              aria-controls={expanded ? `${elementId([menu.id])}-menu` : undefined} aria-disabled={menu.disabled || undefined}
              tabIndex={tabId === menu.id ? 0 : -1} variant="ghost" size="sm" compact
              onFocus={() => setRovingId(menu.id)}
              onClick={() => {
                if (menu.disabled) return
                if (expanded) finish(true)
                else openMenu([menu.id], 'first')
              }}
              onPointerMove={event => {
                if (event.pointerType !== 'touch' && open && !expanded && !menu.disabled) {
                  openMenu([menu.id], 'first')
                }
              }}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing || event.defaultPrevented) return
                const rtl = getDirection() === 'rtl'
                if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                  consume(event)
                  moveRoot(menu.id, (event.key === 'ArrowRight') !== rtl ? 1 : -1, open)
                } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  consume(event)
                  if (!menu.disabled) openMenu([menu.id], event.key === 'ArrowDown' ? 'first' : 'last')
                } else if (event.key === 'Escape' && open) {
                  consume(event)
                  finish(true)
                } else if (event.key === 'Tab' && open) {
                  finish()
                } else {
                  const next = event.key === 'Home' ? menus[0] : event.key === 'End' ? menus[menus.length - 1] : nextMatch(menus, index, event)
                  if (!next) return
                  consume(event)
                  moveRoot(menu.id, menus.indexOf(next) - index, open)
                }
              }}
              style={{
                minHeight: 'var(--size-md)', height: 'auto', paddingBlock: 'var(--spacing-xs)',
                ...(expanded && { backgroundColor: 'var(--bg-active)' }),
                ...(menu.disabled && { opacity: 0.55, cursor: 'not-allowed' }),
              }}>
              {menu.label}
            </Button>
          )
        })}
      </HStack>
      {open && portal && createPortal(
        <div ref={overlayRef} dir={dir ?? direction}>
          {levels.map(level => <MenuPanel key={pathKey(level.path)} {...level} expanded={expanded} direction={dir ?? direction}
            nodes={nodes} elementId={elementId} focusRequest={request} openMenu={openMenu} closeLevel={closeLevel}
            moveRoot={moveRoot} finish={finish} />)}
        </div>,
        portal,
      )}
    </div>
  )
}
