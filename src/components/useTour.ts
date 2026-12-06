import { useCallback, useState, useSyncExternalStore } from 'react'

// Keep completion available for the session if browser storage rejects a write.
const sessionDecisions = new Map<string, boolean>()
const changeEvent = 'forge-tour-completion'

function isComplete(key: string) {
  const decision = sessionDecisions.get(key)
  if (decision !== undefined) return decision
  try {
    return window.localStorage.getItem(key) === 'completed'
  } catch {
    return false
  }
}

function saveDecision(key: string, completed: boolean) {
  try {
    if (completed) window.localStorage.setItem(key, 'completed')
    else window.localStorage.removeItem(key)
    sessionDecisions.delete(key)
  } catch {
    sessionDecisions.set(key, completed)
  }
  window.dispatchEvent(new Event(changeEvent))
}

function subscribe(notify: () => void) {
  window.addEventListener(changeEvent, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(changeEvent, notify)
    window.removeEventListener('storage', notify)
  }
}

export function useTour(key: string) {
  const storageKey = 'tour-' + key
  const [open, setOpen] = useState(false)
  const hasCompleted = useSyncExternalStore(subscribe, () => isComplete(storageKey), () => false)
  const start = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])
  const complete = useCallback(() => {
    saveDecision(storageKey, true)
    close()
  }, [storageKey, close])
  const reset = useCallback(() => saveDecision(storageKey, false), [storageKey])
  return { open, hasCompleted, start, close, complete, reset }
}
