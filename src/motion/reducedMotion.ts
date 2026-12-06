import { createContext, useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'

export const ReducedMotionContext = createContext<boolean | null | undefined>(undefined)

function getMediaQuery() {
  return typeof window !== 'undefined' ? window.matchMedia?.(query) : undefined
}

function subscribe(onChange: () => void) {
  const media = getMediaQuery()
  if (!media) return unsubscribe
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }
  media.addListener(onChange)
  return () => media.removeListener(onChange)
}

function unsubscribe() {}
function subscribeDisabled() { return unsubscribe }
function getSystemSnapshot() { return getMediaQuery()?.matches ?? false }
function getServerSnapshot() { return null }

export function useSystemReducedMotion(enabled: boolean): boolean | null {
  return useSyncExternalStore(
    enabled ? subscribe : subscribeDisabled,
    enabled ? getSystemSnapshot : getServerSnapshot,
    getServerSnapshot
  )
}
