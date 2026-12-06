import { useCallback, useState, type ForwardedRef } from 'react'
import { useForwardedElement } from './useForwardedElement'
import { useBrowserLayoutEffect } from './useOverlayPosition'

/** Flipping a horizontal submenu is insufficient when neither side has room. */
export function useContextSubmenuBounds(ref: ForwardedRef<HTMLDivElement>, enabled = true) {
  return useHorizontalMenuBounds(ref, '[data-slot="context-menu-sub-content"], [data-slot="menubar-sub-content"]', enabled)
}

export function useHorizontalMenuBounds(ref: ForwardedRef<HTMLDivElement>, selector: string, enabled = true) {
  const { attach } = useForwardedElement(ref)
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  const connect = useCallback((element: HTMLDivElement | null) => {
    attach(element)
    if (enabled) setNode(element)
  }, [attach, enabled])

  useBrowserLayoutEffect(() => {
    const panel = node?.closest<HTMLElement>(selector)
    const win = panel?.ownerDocument.defaultView
    if (!panel || !win || !enabled) return
    let shift = 0
    const update = () => {
      const bounds = panel.getBoundingClientRect()
      if (!bounds.width) return
      const originalLeft = bounds.left - shift
      const max = panel.ownerDocument.documentElement.clientWidth - bounds.width - 4
      const left = Math.max(4, Math.min(originalLeft, max))
      const next = Math.round((left - originalLeft) * 100) / 100
      if (Math.abs(next - shift) < .02) return
      shift = next
      panel.style.setProperty('--forge-context-submenu-shift', shift + 'px')
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(panel)
    const position = new MutationObserver(update)
    // Radix positions a separate wrapper. React Aria positions its popover directly.
    position.observe(panel.parentElement?.hasAttribute('data-radix-popper-content-wrapper') ? panel.parentElement : panel,
      { attributes: true, attributeFilter: ['style'] })
    win.addEventListener('resize', update)
    win.addEventListener('scroll', update, true)
    return () => {
      resize.disconnect()
      position.disconnect()
      win.removeEventListener('resize', update)
      win.removeEventListener('scroll', update, true)
      panel.style.removeProperty('--forge-context-submenu-shift')
    }
  }, [node, enabled, selector])

  return connect
}
