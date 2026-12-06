import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref
} from 'react'

// TYPES

export interface AnimatePresenceProps {
  children: ReactNode
  /**
   * Called once when an exit finishes and no other exits remain. Re-entry alone does not call it.
   */
  onExitComplete?: () => void
  /**
   * When false, children skip their initial mount animation.
   * After the first render, behaves normally.
   */
  initial?: boolean
  /**
   * Controls how entering and exiting children are handled.
   * - "sync" (default): enter and exit happen simultaneously
   * - "wait": the latest requested children wait until active exits finish
   * - "popLayout": exiting children retain their position out of flow so new children enter immediately
   */
  mode?: 'sync' | 'wait' | 'popLayout'
}

interface TrackedChild {
  key: string
  element: ReactElement
  isPresent: boolean
  /** For popLayout: captured position in the containing block when an exit starts. */
  exitStyle?: CSSProperties
}

interface PresenceState {
  tracked: TrackedChild[]
  pending: TrackedChild[]
  completed: number
}

// HELPERS

function getChildKey(child: ReactElement, index: number): string {
  if (child.key != null) return String(child.key)
  return `__fp_${index}`
}

function childrenToArray(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter(isValidElement) as ReactElement[]
}

function getPopStyle(element: HTMLElement): CSSProperties {
  const style = getComputedStyle(element)
  return {
    position: 'absolute',
    left: element.offsetLeft - (parseFloat(style.marginLeft) || 0),
    top: element.offsetTop - (parseFloat(style.marginTop) || 0),
    right: 'auto',
    bottom: 'auto',
    width: style.width,
    height: style.height
  }
}

// COMPONENT

/**
 * Defers the unmount of children until their exit animation has completed.
 *
 * Pairs with <Motion>; when a child with an `exit` prop is removed from
 * the children array, AnimatePresence keeps it mounted, flips `isPresent`
 * to false so Motion plays the exit transition, then actually unmounts it
 * once Motion calls `onExitComplete`.
 *
 * Children must have stable `key` props for tracking. Without keys the
 * component falls back to index-based tracking which only works for
 * fixed-size lists.
 *
 * @example
 *   <AnimatePresence>
 *     {show && (
 *       <Motion
 *         key="modal"
 *         initial={{ opacity: 0, scale: 0.95 }}
 *         animate={{ opacity: 1, scale: 1 }}
 *         exit={{ opacity: 0, scale: 0.95 }}
 *       >
 *         <DialogContent />
 *       </Motion>
 *     )}
 *   </AnimatePresence>
 */
export function AnimatePresence({
  children,
  onExitComplete,
  initial = true,
  mode = 'sync'
}: AnimatePresenceProps) {
  const [{ tracked, completed }, setPresence] = useState<PresenceState>(() => {
    const arr = childrenToArray(children)
    return {
      tracked: arr.map((el, i) => ({ key: getChildKey(el, i), element: el, isPresent: true })),
      pending: [],
      completed: 0
    }
  })

  // Track refs for popLayout position capture.
  const childRefs = useRef<Map<string, HTMLElement>>(new Map())

  const firstRenderRef = useRef(true)
  const notified = useRef(0)

  useEffect(() => {
    const nextArr = childrenToArray(children)
    const nextKeys = new Set(nextArr.map((el, i) => getChildKey(el, i)))

    setPresence((prev) => {
      const merged: TrackedChild[] = []
      const seen = new Set<string>()
      const newEntries: TrackedChild[] = []

      for (const t of prev.tracked) {
        if (nextKeys.has(t.key)) {
          const latest = nextArr.find((el, i) => getChildKey(el, i) === t.key)!
          merged.push({ key: t.key, element: latest, isPresent: true })
          seen.add(t.key)
        } else {
          if (mode === 'popLayout') {
            const el = childRefs.current.get(t.key)
            const exitStyle = t.exitStyle ?? (el ? getPopStyle(el) : undefined)
            merged.push({ ...t, isPresent: false, exitStyle })
          } else {
            merged.push({ ...t, isPresent: false })
          }
        }
      }

      nextArr.forEach((el, i) => {
        const key = getChildKey(el, i)
        if (!seen.has(key) && !merged.some((m) => m.key === key)) {
          newEntries.push({ key, element: el, isPresent: true })
        }
      })

      const someExiting = merged.some((t) => !t.isPresent)

      return mode === 'wait' && someExiting
        ? { ...prev, tracked: merged, pending: newEntries }
        : { ...prev, tracked: [...merged, ...newEntries], pending: [] }
    })
  }, [children, mode])

  useEffect(() => {
    firstRenderRef.current = false
  }, [])

  useEffect(() => {
    if (completed === notified.current) return
    notified.current = completed
    onExitComplete?.()
  }, [completed, onExitComplete])

  const handleExitComplete = useCallback((key: string) => {
    setPresence((prev) => {
      if (!prev.tracked.some((t) => t.key === key && !t.isPresent)) return prev
      const next = prev.tracked.filter((t) => t.key !== key)
      const allDone = next.every((t) => t.isPresent)

      return allDone
        ? { tracked: [...next, ...prev.pending], pending: [], completed: prev.completed + 1 }
        : { ...prev, tracked: next }
    })
  }, [])

  // Ref callback for popLayout
  const setChildRef = useCallback((key: string, node: HTMLElement | null) => {
    if (node) {
      childRefs.current.set(key, node)
    } else {
      childRefs.current.delete(key)
    }
  }, [])

  return (
    <>
      {tracked.map((t) => {
        const skipInitial =
          initial === false && firstRenderRef.current
            ? { initial: false }
            : {}

        const extraProps: Record<string, unknown> = {
          ...skipInitial,
          key: t.key,
          isPresent: t.isPresent,
          onExitComplete: () => handleExitComplete(t.key)
        }

        if (mode === 'popLayout') {
          const originalRef = (Object.getOwnPropertyDescriptor(t.element.props, 'ref')?.value ??
            Object.getOwnPropertyDescriptor(t.element, 'ref')?.value) as Ref<HTMLElement> | undefined
          let disposeRef: (() => void) | undefined
          extraProps.ref = (node: HTMLElement | null) => {
            setChildRef(t.key, node)
            if (typeof originalRef === 'function') {
              if (!node && disposeRef) {
                disposeRef()
                disposeRef = undefined
              } else {
                const dispose = originalRef(node) as unknown
                if (typeof dispose === 'function') disposeRef = dispose as () => void
              }
            } else if (originalRef && typeof originalRef === 'object') {
              (originalRef as { current: HTMLElement | null }).current = node
            }
          }
          if (!t.isPresent && t.exitStyle) {
            extraProps.style = {
              ...(t.element.props?.style ?? {}),
              ...t.exitStyle
            }
          }
        }

        return cloneElement(t.element, extraProps)
      })}
    </>
  )
}
