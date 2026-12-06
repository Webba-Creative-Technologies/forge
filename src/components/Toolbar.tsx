import { forwardRef, useCallback, useLayoutEffect, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './Button'
import { ToggleGroup, ToggleGroupItem } from './Toggle'
import { ToolbarOrientationContext, toolbarScopeSelector } from './toolbarContext'
import { useOptionalDirection } from './Direction'
import '../styles/toolbar.css'

export interface ToolbarItem {
  id: string
  icon?: ReactNode
  label?: string
  tooltip?: string
  onClick?: () => void
  /** Set false or true for a two-state action. Omit for a momentary command. */
  active?: boolean
  disabled?: boolean
  type?: 'button' | 'separator' | 'spacer'
}

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  items?: readonly ToolbarItem[]
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'ghost' | 'floating'
  orientation?: 'horizontal' | 'vertical'
  /** Continue at the opposite end when pressing an arrow at the edge. */
  loop?: boolean
}

const controlSelector = 'button, a[href]'

const disabledSelector = ':disabled, [aria-disabled="true"]'

function controlsIn(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(controlSelector)).filter(control =>
    control.closest(toolbarScopeSelector) === root &&
    !control.closest('[hidden], [inert], [aria-hidden="true"]') &&
    control.getClientRects().length > 0
  )
}

// Consecutive controlled toggle items share a group; commands and separators retain their order.
function groupToolbarItems(items: readonly ToolbarItem[]) {
  const groups: (ToolbarItem | ToolbarItem[])[] = []
  for (const item of items) {
    if ((!item.type || item.type === 'button') && item.active !== undefined) {
      const previous = groups[groups.length - 1]
      if (Array.isArray(previous)) previous.push(item)
      else groups.push([item])
    } else {
      groups.push(item)
    }
  }
  return groups
}

export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar({
  items = [], size = 'md', variant = 'default', orientation = 'horizontal', loop = true,
  children, dir, onFocus, onKeyDown, ...props
}, forwardedRef) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const current = useRef<HTMLElement | null>(null)
  const inheritedDirection = useOptionalDirection()
  const setRoot = useCallback((element: HTMLDivElement | null) => {
    rootRef.current = element
    if (typeof forwardedRef === 'function') forwardedRef(element)
    else if (forwardedRef) forwardedRef.current = element
  }, [forwardedRef])

  // Children may contribute ordinary Forge buttons or links and may change independently of items.
  const syncTabStop = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const controls = controlsIn(root)
    if (!current.current || !controls.includes(current.current) || current.current.matches(disabledSelector)) {
      current.current = controls.find(control => !control.matches(disabledSelector)) ?? null
    }
    for (const control of controls) {
      const index = control === current.current ? 0 : -1
      if (control.tabIndex !== index) control.tabIndex = index
    }
  }, [])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    syncTabStop()
    const observer = new MutationObserver(syncTabStop)
    observer.observe(root, { subtree: true, childList: true, attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'inert', 'aria-hidden', 'href', 'tabindex'] })
    return () => observer.disconnect()
  }, [syncTabStop])

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const target = event.target as HTMLElement
    if (!target.matches(controlSelector) || target.closest(toolbarScopeSelector) !== event.currentTarget) return
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const next = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    const prev = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
    if (!['Home', 'End', next, prev].includes(event.key)) return
    const controls = controlsIn(event.currentTarget).filter(control => !control.matches(disabledSelector))
    const index = controls.indexOf(target)
    if (index < 0) return
    event.preventDefault()
    let destination = event.key === 'Home' ? 0 : event.key === 'End' ? controls.length - 1
      : index + (event.key === next ? 1 : -1)
    if (loop) destination = (destination + controls.length) % controls.length
    controls[destination]?.focus()
  }

  return (
    <ToolbarOrientationContext.Provider value={orientation}>
      <div {...props} ref={setRoot} role="toolbar" dir={dir ?? inheritedDirection} aria-orientation={orientation}
        data-slot="toolbar" data-size={size} data-variant={variant} data-has-spacer={items.some(item => item.type === 'spacer') || undefined}
        onKeyDown={navigate} onFocus={event => {
          onFocus?.(event)
          const target = event.target as HTMLElement
          if (target.matches(controlSelector) && target.closest(toolbarScopeSelector) === event.currentTarget) {
            current.current = target
            syncTabStop()
          }
        }}>
        {groupToolbarItems(items).map(item => {
          if (Array.isArray(item)) {
            return <ToggleGroup key={item[0].id} type="multiple" size={size === 'md' ? 'default' : size}
              value={item.filter(tool => tool.active).map(tool => tool.id)} spacing={1} data-toolbar-toggles="">
              {item.map(tool => (
                <ToggleGroupItem key={tool.id} value={tool.id} disabled={tool.disabled} onClick={tool.onClick}
                  aria-label={tool.label ? undefined : tool.tooltip || tool.id} title={tool.tooltip || tool.label}>
                  {tool.icon && <span aria-hidden="true" data-slot="toolbar-icon">{tool.icon}</span>}
                  {tool.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
          if (item.type === 'separator') {
            return <div key={item.id} data-slot="toolbar-separator" role="separator"
              aria-orientation={orientation === 'vertical' ? 'horizontal' : 'vertical'} />
          }
          if (item.type === 'spacer') return <div key={item.id} data-slot="toolbar-spacer" aria-hidden="true" />
          return <Button key={item.id} type="button" size={size} compact data-slot="toolbar-button"
            variant="ghost"
            aria-label={item.label ? undefined : item.tooltip || item.id} title={item.tooltip || item.label}
            disabled={item.disabled} onClick={item.onClick}
            icon={item.icon && <span aria-hidden="true" data-slot="toolbar-icon">{item.icon}</span>}
            style={{ height: 'var(--toolbar-control)', ...(item.label ? {} : { width: 'var(--toolbar-control)', padding: 0 }) }}>
            {item.label}
          </Button>
        })}
        {children}
      </div>
    </ToolbarOrientationContext.Provider>
  )
})

export interface ToolbarGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup(props, ref) {
  return <div {...props} ref={ref} data-slot="toolbar-group" role="group" />
})
