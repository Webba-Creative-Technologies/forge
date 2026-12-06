import './focusModality.css'

type Modality = 'programmatic' | 'pointer' | 'keyboard'
const installations = new WeakMap<Document, { count: number; focus: (target: Element | null) => void; dispose: () => void }>()
const navigationKeys = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'])

const editableSelector = 'textarea,input:not([type]),input:is([type="text"],[type="search"],[type="email"],[type="url"],[type="tel"],[type="password"],[type="number"]),[contenteditable]:not([contenteditable="false"])'
const editingShortcuts = new Set(['a', 'c', 'v', 'x', 'y', 'z'])

function usesKeyboardNavigation(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229 || event.getModifierState('AltGraph')) return false
  if (navigationKeys.has(event.key) || event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) return true
  const editing = (event.target as Element | null)?.closest?.(editableSelector)
  if (event.key === 'Enter') return !editing?.matches('textarea,[contenteditable]')
  if (event.key.length !== 1) return false
  if (event.ctrlKey || event.metaKey) return !editing || !editingShortcuts.has(event.key.toLowerCase())
  return !editing
}

export function isKeyboardFocus(element: Element) {
  const modality = element.ownerDocument.documentElement.dataset.forgeFocusModality
  return modality ? modality === 'keyboard' : element.matches(':focus-visible')
}

// React focus events follow their provider through portals, including third-party
// primitives that mount outside the provider's DOM subtree.
export function registerForgeFocus(target: Element) {
  installations.get(target.ownerDocument)?.focus(target)
}

// Keep one set of capture listeners per document. Portals and nested providers
// follow the event that initiated a focus transfer, even when focus does not move.
export function retainFocusModality(doc: Document) {
  let installation = installations.get(doc)
  if (!installation) {
    const root = doc.documentElement
    let modality: Modality = 'programmatic'
    let focused: Element | null = null
    function focus(target: Element | null) {
      if (focused !== target) {
        focused?.removeAttribute('data-forge-focused')
        focused?.removeAttribute('data-forge-keyboard-focus')
        focused = target
        focused?.setAttribute('data-forge-focused', '')
      }
      focused?.toggleAttribute('data-forge-keyboard-focus', modality === 'keyboard')
    }
    function update(next: Modality) {
      if (modality === next && root.dataset.forgeFocusModality === next) return
      modality = next
      root.dataset.forgeFocusModality = next
      focus(focused)
    }
    const pointer = () => update('pointer')
    const keydown = (event: KeyboardEvent) => { if (usesKeyboardNavigation(event)) update('keyboard') }
    const blur = () => focus(null)
    update(modality)
    if (doc.activeElement?.closest('[data-forge-provider]')) focus(doc.activeElement)
    doc.addEventListener('keydown', keydown, true)
    doc.addEventListener('pointerdown', pointer, true)
    doc.addEventListener('touchstart', pointer, { capture: true, passive: true })
    doc.addEventListener('focusout', blur, true)
    installation = { count: 0, focus, dispose() {
      doc.removeEventListener('keydown', keydown, true)
      doc.removeEventListener('pointerdown', pointer, true)
      doc.removeEventListener('touchstart', pointer, true)
      doc.removeEventListener('focusout', blur, true)
      focus(null)
      delete root.dataset.forgeFocusModality
    } }
    installations.set(doc, installation)
  }
  installation.count++
  return () => {
    if (--installation.count === 0) {
      installation.dispose()
      installations.delete(doc)
    }
  }
}
