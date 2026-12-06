import { useEffect, useLayoutEffect, useRef, useState } from 'react'

type CopyState = 'idle' | 'copied' | 'failed'
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Scope feedback and completion callbacks to the latest copy of the current text. */
export function useClipboardFeedback(value: string, timeout = 2000, onCopy?: () => void, onCopyError?: (error: unknown) => void) {
  const [status, setStatus] = useState<CopyState>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const attempt = useRef(0)
  useClientLayoutEffect(() => {
    setStatus('idle')
    return () => {
      attempt.current++
      clearTimeout(timer.current)
    }
  }, [value])

  async function copy() {
    const current = ++attempt.current
    clearTimeout(timer.current)
    setStatus('idle')
    let next: CopyState = 'copied'
    let failure: unknown
    try {
      await navigator.clipboard.writeText(value)
    } catch (error) {
      next = 'failed'
      failure = error
    }
    if (current !== attempt.current) return
    setStatus(next)
    timer.current = setTimeout(() => setStatus('idle'), Math.max(0, timeout))
    if (next === 'copied') onCopy?.()
    else onCopyError?.(failure)
  }
  return { copy, status }
}
