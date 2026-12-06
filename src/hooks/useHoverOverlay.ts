import { isKeyboardFocus } from './focusModality'
import { useEffect, useRef, useState, type FocusEvent, type ForwardedRef, type PointerEvent } from 'react'
import { useOverlayOpen, type OverlayOpenProps } from './useOverlayOpen'
import { useForwardedElement } from './useForwardedElement'

export function useHoverOverlay<T extends HTMLElement = HTMLDivElement>(delay: number, disabled = false, ref?: ForwardedRef<HTMLDivElement>,
  options: OverlayOpenProps & { closeDelay?: number; ignoreTouchFocus?: boolean; dismissOnOutsidePress?: boolean } = {}) {
  const { open: visible, setOpen } = useOverlayOpen(options)
  const current = useRef({ visible, setOpen })
  current.current = { visible, setOpen }
  const touch = useRef(false)
  function setVisible(next: boolean) {
    if (current.current.visible !== next) current.current.setOpen(next)
  }
  const triggerRef = useRef<T | null>(null)
  const [pendingOpen, setPendingOpen] = useState(false)
  const { element: panelRef, attach: attachPanel } = useForwardedElement(ref)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const activity = useRef({ pointer: false, focus: false, dismissed: false })

  function requestOpen() {
    clearTimeout(timer.current)
    if (!disabled && !activity.current.dismissed) {
      if (delay <= 0 || current.current.visible) setVisible(true)
      else {
        setPendingOpen(true)
        timer.current = setTimeout(() => {
          setPendingOpen(false)
          setVisible(true)
        }, delay)
      }
    }
  }

  function dismiss() {
    clearTimeout(timer.current)
    setPendingOpen(false)
    activity.current.dismissed = activity.current.pointer || activity.current.focus
    setVisible(false)
  }

  function exit() {
    if (activity.current.pointer || activity.current.focus) return
    clearTimeout(timer.current)
    setPendingOpen(false)
    activity.current.dismissed = false
    // Leave time to cross a gap between the trigger and panel.
    timer.current = setTimeout(() => setVisible(false), options.closeDelay ?? 180)
  }

  function inside(target: EventTarget | null) {
    return target instanceof Node && (triggerRef.current?.contains(target) || panelRef.current?.contains(target))
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!disabled) return
    clearTimeout(timer.current)
    setPendingOpen(false)
    activity.current = { pointer: false, focus: false, dismissed: false }
    setVisible(false)
  }, [disabled])

  useEffect(() => {
    if ((!visible && !pendingOpen) || disabled) return
    const document = triggerRef.current?.ownerDocument
    const window = document?.defaultView
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || triggerRef.current?.closest('[inert]')) return
      // During the pointer travel delay the panel is still visible, but a
      // newly focused control or overlay should already handle its own Escape.
      if (activity.current.pointer || inside(event.target)) event.preventDefault()
      dismiss()
    }
    function onOutsidePress(event: globalThis.PointerEvent) {
      if (!inside(event.target)) {
        activity.current.pointer = false
        dismiss()
      }
    }
    function onScroll(event: Event) {
      // Focusing an offscreen trigger scrolls it into view. Keep that keyboard
      // preview attached while it owns focus, including inside a long document.
      if (activity.current.focus && inside(document?.activeElement ?? null)) return
      if (event.target === document || event.target === document?.documentElement || event.target === document?.body) dismiss()
    }
    // Consume Escape before a surrounding modal's dismiss handler.
    document?.addEventListener('keydown', onKey, true)
    if (options.dismissOnOutsidePress) document?.addEventListener('pointerdown', onOutsidePress, true)
    window?.addEventListener('scroll', onScroll, true)
    return () => {
      document?.removeEventListener('keydown', onKey, true)
      document?.removeEventListener('pointerdown', onOutsidePress, true)
      window?.removeEventListener('scroll', onScroll, true)
    }
  }, [disabled, visible, pendingOpen, options.dismissOnOutsidePress])

  return {
    visible: visible && !disabled,
    dismiss,
    triggerRef,
    panelRef,
    attachPanel,
    bind: {
      onPointerDownCapture(event: PointerEvent<HTMLElement>) { touch.current = event.pointerType === 'touch' },
      onPointerEnter(event: PointerEvent<HTMLElement>) {
        if (event.pointerType === 'touch') return
        // A dismissed panel may unmount under the pointer without a leave event.
        if (!inside(event.relatedTarget) && !activity.current.focus) activity.current.dismissed = false
        activity.current.pointer = true
        requestOpen()
      },
      onPointerLeave(event: PointerEvent<HTMLElement>) {
        if (event.pointerType === 'touch' || inside(event.relatedTarget)) return
        activity.current.pointer = false
        exit()
      },
      onFocus(event: FocusEvent<HTMLElement>) {
        if (inside(event.relatedTarget)) return
        if (options.ignoreTouchFocus && touch.current && event.target instanceof HTMLElement && !isKeyboardFocus(event.target)) return
        activity.current.focus = true
        requestOpen()
      },
      onBlur(event: FocusEvent<HTMLElement>) {
        if (inside(event.relatedTarget)) return
        activity.current.focus = false
        exit()
      }
    }
  }
}
