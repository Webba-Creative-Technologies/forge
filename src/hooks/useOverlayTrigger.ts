import { useId, useRef, type RefObject } from 'react'
import { useBrowserLayoutEffect } from './useOverlayPosition'

export const overlayControlSelector = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'

export function useOverlayTrigger(
  anchor: RefObject<HTMLElement>, panel: RefObject<HTMLElement>, panelId: string,
  role: 'menu' | 'dialog', open: boolean, labelledByTrigger = true, panelLabelledBy?: string,
  getPanelName?: (element: HTMLElement) => string | null | undefined
) {
  const fallbackId = useId()
  const controlRef = useRef<HTMLElement | null>(null)
  const config = useRef({ panel, panelId, role, open, labelledByTrigger, panelLabelledBy, getPanelName })
  const sync = useRef<(() => void) | null>(null)

  useBrowserLayoutEffect(() => {
    const wrapper = anchor.current
    if (!wrapper) return
    let original: Array<readonly [string, string | null]> = []

    function restore() {
      for (const [name, value] of original) {
        if (value === null) controlRef.current?.removeAttribute(name)
        else controlRef.current?.setAttribute(name, value)
      }
    }

    function update() {
      if (!wrapper) return
      const control = wrapper.querySelector<HTMLElement>(overlayControlSelector) ?? wrapper
      const { panel, panelId, role, open, labelledByTrigger, panelLabelledBy, getPanelName } = config.current
      // The public trigger accepts ReactNode, including components that do not forward props.
      const attributes: Record<string, string | null> = {
        id: control.id || fallbackId,
        'aria-haspopup': role,
        'aria-expanded': String(open),
        'aria-controls': open ? panel.current?.id || panelId : null
      }
      if (control === wrapper) Object.assign(attributes, { role: 'button', tabindex: '0' })
      if (controlRef.current !== control) {
        restore()
        original = Object.keys(attributes).map(name => [name, control.getAttribute(name)] as const)
        controlRef.current = control
      }
      for (const [name, value] of Object.entries(attributes)) {
        if (value !== control.getAttribute(name)) {
          if (value === null) control.removeAttribute(name)
          else control.setAttribute(name, value)
        }
      }
      const label = (panel.current && getPanelName?.(panel.current)) ?? panelLabelledBy ?? (labelledByTrigger ? control.id : undefined)
      if (label) panel.current?.setAttribute('aria-labelledby', label)
      else panel.current?.removeAttribute('aria-labelledby')
    }
    sync.current = update
    update()
    const observer = new MutationObserver(update)
    observer.observe(wrapper, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      restore()
      controlRef.current = null
      sync.current = null
    }
  }, [anchor, fallbackId])

  useBrowserLayoutEffect(() => {
    config.current = { panel, panelId, role, open, labelledByTrigger, panelLabelledBy, getPanelName }
    sync.current?.()
  }, [panel, panelId, role, open, labelledByTrigger, panelLabelledBy, getPanelName])

  return controlRef
}
