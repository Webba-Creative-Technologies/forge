import { useCallback, useRef, type ForwardedRef } from 'react'

export function useForwardedElement<T extends HTMLElement>(ref: ForwardedRef<T> = null) {
  const element = useRef<T | null>(null)
  const detach = useRef<(() => void) | null>(null)
  const attach = useCallback((node: T | null) => {
    element.current = node
    if (typeof ref === 'function') {
      if (!node && detach.current) {
        const cleanup = detach.current
        detach.current = null
        cleanup()
      } else {
        const cleanup: unknown = ref(node)
        if (typeof cleanup === 'function') detach.current = cleanup as () => void
      }
    } else if (ref) {
      ref.current = node
    }
  }, [ref])
  return { element, attach }
}
