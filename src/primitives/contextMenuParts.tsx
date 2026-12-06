import { forwardRef, type HTMLAttributes, type KeyboardEvent } from 'react'

/** Some browsers do not dispatch contextmenu for the keyboard shortcut. */
export function openContextMenuFromKey(event: KeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || event.repeat || (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey))) return
  const target = event.currentTarget
  event.preventDefault()
  event.stopPropagation()
  const bounds = target.getBoundingClientRect()
  const x = target.matches(':dir(rtl)') ? bounds.right : bounds.left
  target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: x, clientY: bounds.bottom }))
}

export interface ContextMenuItemAppearance {
  inset?: boolean
  variant?: 'default' | 'destructive'
}

export function MenuSeparator({ menu }: { menu: 'context-menu' | 'dropdown-menu' | 'menubar' }) {
  return <div role="separator" data-slot={`${menu}-separator`} />
}

export const ContextMenuShortcut = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function ContextMenuShortcut(props, ref) {
  return <span {...props} ref={ref} data-slot="context-menu-shortcut" />
})

export const DropdownMenuShortcut = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function DropdownMenuShortcut(props, ref) {
  return <span {...props} ref={ref} data-slot="dropdown-menu-shortcut" />
})

export const MenubarShortcut = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function MenubarShortcut(props, ref) {
  return <span {...props} ref={ref} data-slot="menubar-shortcut" />
})
