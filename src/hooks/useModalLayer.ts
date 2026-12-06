import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, type ForwardedRef, type RefObject } from 'react'
import { Z_INDEX } from '../constants'
import { useForwardedElement } from './useForwardedElement'

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const tabStopSelector = 'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]:not([contenteditable="false"])'
const layerStride = Z_INDEX.modal - Z_INDEX.drawerBackdrop + 40

interface Layer {
  id: string
  parent: string | null
  dialog: HTMLElement
  boundary: HTMLElement
  external: HTMLElement | null
  panelZIndex: number
  opener: HTMLElement | null
  returnContainer: HTMLElement | null
  lastFocus: HTMLElement | null
  escape: () => void
}

interface LayerStack {
  layers: Layer[]
  inert: Set<HTMLElement>
  dispose: () => void
}

const stacks = new WeakMap<Document, LayerStack>()
const layerOffset = '--forge-modal-layer-offset'
const portalIndex = '--forge-modal-portal-z'
const portals = new WeakMap<Document, Map<HTMLElement, { owner: string; close?: () => void }>>()
export const ModalLayerContext = createContext<string | null>(null)

function topLayer(stack?: LayerStack) {
  return stack?.layers[stack.layers.length - 1]
}

function asElement(value: Element | null): HTMLElement | null {
  return value && 'focus' in value ? value as HTMLElement : null
}

function layerPortals(layer: Layer) {
  return Array.from(portals.get(layer.dialog.ownerDocument) ?? []).filter(([element, portal]) =>
    portal.owner === layer.id && element.isConnected
  )
}

function layerContains(layer: Layer, element: Element | null) {
  return layer.dialog.contains(element) || layer.external?.contains(element) || layerPortals(layer).some(([portal]) => portal.contains(element))
}

function canTabTo(element: HTMLElement) {
  return element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert]') &&
    element.getClientRects().length > 0 && element.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible'
}

function tabStops(layer: Layer) {
  const scopes = [layer.dialog, ...layerPortals(layer).map(([element]) => element)]
  if (layer.external) scopes.push(layer.external)
  const elements = scopes.flatMap(scope => [
    ...(scope === layer.external && scope.matches(tabStopSelector) ? [scope] : []),
    ...Array.from(scope.querySelectorAll<HTMLElement>(tabStopSelector))
  ]).filter(canTabTo)
  return elements.filter(element => {
    const radio = element as HTMLInputElement
    if (!radio.matches('input[type="radio"][name]')) return true
    const group = elements.filter(other => {
      const member = other as HTMLInputElement
      return member.type === 'radio' && member.name === radio.name && member.form === radio.form
    }) as HTMLInputElement[]
    return (group.find(member => member.checked) ?? group[0]) === radio
  }).sort((first, second) => (first.tabIndex || Infinity) - (second.tabIndex || Infinity))
}

function moveFocus(layer: Layer, preferred?: HTMLElement | null) {
  if (preferred?.isConnected && layerContains(layer, preferred)) preferred.focus({ preventScroll: true })
  if (!layerContains(layer, layer.dialog.ownerDocument.activeElement)) {
    const first = tabStops(layer)[0] ?? layer.dialog
    first.focus({ preventScroll: true })
  }
}

function syncInert(stack: LayerStack) {
  const top = topLayer(stack)
  const next = new Set<HTMLElement>()
  let offset = 0
  for (const layer of stack.layers) {
    layer.boundary.style.setProperty(layerOffset, String(offset))
    for (const [portal] of layerPortals(layer)) portal.style.setProperty(portalIndex, String(layer.panelZIndex + offset + 1))
    offset += layerStride + layer.panelZIndex - Z_INDEX.modal
  }
  if (top) {
    const body = top.dialog.ownerDocument.body
    const roots = [top.boundary, ...layerPortals(top).map(([element]) => element)]
    if (top.external) roots.push(top.external)
    const protectedBranches = new Set<HTMLElement>()
    for (const root of roots) {
      for (let branch: HTMLElement | null = root; branch && branch !== body; branch = branch.parentElement) {
        protectedBranches.add(branch)
      }
    }
    for (const branch of protectedBranches) {
      for (const sibling of Array.from(branch.parentElement?.children ?? [])) {
        if ('inert' in sibling && !protectedBranches.has(sibling as HTMLElement)) next.add(sibling as HTMLElement)
      }
    }
  }

  for (const element of stack.inert) {
    if (!next.has(element)) {
      element.inert = false
      stack.inert.delete(element)
    }
  }
  for (const element of next) {
    if (!element.inert) {
      element.inert = true
      stack.inert.add(element)
    }
  }
}

function createStack(document: Document): LayerStack {
  const bodyStyle = document.body.style
  const overflow = ['overflow-x', 'overflow-y'].map(property => ({
    property,
    value: bodyStyle.getPropertyValue(property),
    priority: bodyStyle.getPropertyPriority(property)
  }))
  bodyStyle.setProperty('overflow', 'hidden')

  const stack: LayerStack = {
    layers: [],
    inert: new Set(),
    dispose() {
      observer.disconnect()
      document.removeEventListener('focusin', keepFocus, true)
      document.removeEventListener('keydown', handleKey)
      bodyStyle.removeProperty('overflow')
      for (const { property, value, priority } of overflow) {
        if (value) bodyStyle.setProperty(property, value, priority)
      }
      stacks.delete(document)
    }
  }
  const observer = new MutationObserver(() => syncInert(stack))
  observer.observe(document.body, { childList: true, subtree: true })

  function keepFocus(event: FocusEvent) {
    const top = topLayer(stack)
    if (!top) return
    const target = asElement(event.target as Element | null)
    if (target && layerContains(top, target)) top.lastFocus = target
    else moveFocus(top, top.lastFocus)
  }

  function handleKey(event: KeyboardEvent) {
    const top = topLayer(stack)
    if (!top || event.defaultPrevented || event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      const openPortals = layerPortals(top)
      const closePortal = openPortals[openPortals.length - 1]?.[1].close
      if (closePortal) closePortal()
      else top.escape()
      return
    }
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return

    const stops = tabStops(top)
    const active = document.activeElement
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (!first || !last) {
      event.preventDefault()
      top.dialog.focus({ preventScroll: true })
    } else if (top.external || layerPortals(top).length) {
      const index = stops.indexOf(active as HTMLElement)
      const next = index < 0 ? (event.shiftKey ? last : first) : stops[(index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length]
      event.preventDefault()
      next.focus()
    } else if (event.shiftKey && (active === first || !stops.includes(active as HTMLElement))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (active === last || !stops.includes(active as HTMLElement))) {
      event.preventDefault()
      first.focus()
    }
  }

  document.addEventListener('focusin', keepFocus, true)
  document.addEventListener('keydown', handleKey)
  return stack
}

function register(layer: Layer, initialFocus?: HTMLElement | null) {
  const document = layer.dialog.ownerDocument
  const stack = stacks.get(document) ?? createStack(document)
  stacks.set(document, stack)
  // Child layout effects can register before the parent on the same commit.
  const child = stack.layers.findIndex(existing => existing.parent === layer.id)
  if (child < 0) stack.layers.push(layer)
  else {
    const descendant = stack.layers[child]
    if (descendant.opener && !layer.dialog.contains(descendant.opener)) {
      layer.opener = descendant.opener
      layer.returnContainer = descendant.returnContainer
      descendant.opener = null
    }
    stack.layers.splice(child, 0, layer)
  }
  syncInert(stack)
  if (topLayer(stack) === layer) moveFocus(layer, initialFocus)

  return () => {
    const wasTop = topLayer(stack) === layer
    const index = stack.layers.indexOf(layer)
    for (const other of stack.layers) {
      if (other !== layer && other.opener && layerContains(layer, other.opener)) {
        other.opener = layer.opener
        other.returnContainer = layer.returnContainer
      }
    }
    stack.layers.splice(index, 1)
    layer.boundary.style.removeProperty(layerOffset)
    syncInert(stack)
    const remaining = topLayer(stack)
    if (!remaining) stack.dispose()
    if (!wasTop) return
    if (remaining) {
      const preferred = layer.opener?.isConnected ? layer.opener : remaining.lastFocus
      moveFocus(remaining, preferred)
    } else if (layer.opener) {
      if (layer.opener.isConnected) layer.opener.focus({ preventScroll: true })
      if (document.activeElement === layer.opener) return
      const container = layer.returnContainer?.isConnected ? layer.returnContainer : document.body
      const fallback = Array.from(container.querySelectorAll<HTMLElement>(tabStopSelector)).find(element =>
        !layerContains(layer, element) && canTabTo(element)
      )
      fallback?.focus({ preventScroll: true })
    }
  }
}

interface ModalLayerOptions {
  open: boolean
  onClose?: () => void
  closeOnEscape?: boolean
  /** An external target that remains interactive during a guided step. */
  external?: HTMLElement | null
  panelZIndex?: number
  initialFocus?: RefObject<HTMLElement | null>
}

export function useModalLayer<T extends HTMLElement = HTMLDivElement>(
  { open, onClose, closeOnEscape = true, initialFocus, external = null, panelZIndex = Z_INDEX.modal }: ModalLayerOptions,
  ref?: ForwardedRef<T>
) {
  const id = useId()
  const parent = useContext(ModalLayerContext)
  const { element: dialogRef, attach: attachDialog } = useForwardedElement(ref)
  const boundaryRef = useRef<HTMLDivElement>(null)
  const initialFocusRef = useRef<HTMLButtonElement>(null)
  const options = useRef({ onClose, closeOnEscape, initialFocus })
  useClientLayoutEffect(() => {
    options.current = { onClose, closeOnEscape, initialFocus }
  }, [onClose, closeOnEscape, initialFocus])

  useClientLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    const opener = asElement(dialog.ownerDocument.activeElement)
    return register({
      id, parent, dialog,
      boundary: boundaryRef.current ?? dialog, external: null, panelZIndex,
      opener,
      returnContainer: opener?.parentElement ?? null,
      lastFocus: null,
      escape() {
        if (options.current.closeOnEscape) options.current.onClose?.()
      }
    }, options.current.initialFocus?.current ?? initialFocusRef.current)
  }, [id, open, parent, panelZIndex])

  useClientLayoutEffect(() => {
    const doc = dialogRef.current?.ownerDocument
    const stack = doc && stacks.get(doc)
    const layer = stack?.layers.find(entry => entry.id === id)
    if (!stack || !layer || layer.external === external) return
    layer.external = external
    syncInert(stack)
    if (topLayer(stack) === layer) moveFocus(layer)
  }, [id, open, parent, external, panelZIndex])

  return {
    id, dialogRef, attachDialog, boundaryRef, initialFocusRef,
    dismiss() {
      const document = dialogRef.current?.ownerDocument
      if (document && topLayer(stacks.get(document))?.id === id) onClose?.()
    }
  }
}

export function useModalPortal(open: boolean, ref: RefObject<HTMLElement>, onClose: () => void) {
  const owner = useContext(ModalLayerContext)
  const close = useRef(onClose)
  useClientLayoutEffect(() => { close.current = onClose }, [onClose])
  useClientLayoutEffect(() => {
    const element = ref.current
    if (!open || !owner || !element) return
    const document = element.ownerDocument
    const entries = portals.get(document) ?? new Map()
    portals.set(document, entries)
    const opener = asElement(document.activeElement)
    entries.set(element, {
      owner,
      close() {
        if (opener?.isConnected && element.contains(document.activeElement)) opener.focus({ preventScroll: true })
        close.current()
      }
    })
    const stack = stacks.get(document)
    if (stack) syncInert(stack)
    return () => {
      const restoreFocus = element.contains(document.activeElement)
      entries.delete(element)
      element.style.removeProperty(portalIndex)
      const activeStack = stacks.get(document)
      if (activeStack) syncInert(activeStack)
      const top = topLayer(activeStack)
      if (restoreFocus && top?.id === owner) moveFocus(top, opener)
    }
  }, [open, owner, ref])
  return owner !== null
}
