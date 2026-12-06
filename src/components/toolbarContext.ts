import { createContext, useContext, useLayoutEffect, useState, type ForwardedRef } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'

type ToolbarOrientation = 'horizontal' | 'vertical'

export const ToolbarOrientationContext = createContext<ToolbarOrientation | null>(null)
export const toolbarScopeSelector = [
  '[role="toolbar"]:not([data-toolbar-managed])', '[role="radiogroup"]:not([data-toolbar-managed])',
  '[data-forge-toggle-group]:not([data-toolbar-managed])', '[role="tablist"]', '[role="menu"]',
  '[role="menubar"]', '[role="dialog"]', '[role="alertdialog"]', '[role="listbox"]', '[role="tree"]', '[role="grid"]',
].join(', ')

/** One focus owner for toolbar items; groups in descendant menus or portals keep their own. */
export function useToolbarGroup(ref: ForwardedRef<HTMLDivElement>) {
  const orientation = useContext(ToolbarOrientationContext)
  const { element, attach } = useForwardedElement(ref)
  const [outside, setOutside] = useState(false)
  useLayoutEffect(() => {
    if (orientation) {
      const owner = element.current?.parentElement?.closest(toolbarScopeSelector)
      setOutside(owner?.getAttribute('data-slot') !== 'toolbar')
    }
  }, [element, orientation])
  return { ref: attach, toolbarOrientation: outside ? null : orientation }
}
