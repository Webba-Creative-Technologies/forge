import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useState, type ReactNode } from 'react'

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const DismissContext = createContext<{
  first?: string
  register: (id: string) => () => void
} | null>(null)

/** A composed footer or custom close control takes precedence over the default header control. */
export function DialogDismissScope({ children }: { children: (hasCustomClose: boolean) => ReactNode }) {
  const [ids, setIds] = useState<string[]>([])
  const register = useCallback((id: string) => {
    setIds(current => current.includes(id) ? current : [...current, id])
    return () => setIds(current => current.filter(value => value !== id))
  }, [])
  return <DismissContext.Provider value={{ first: ids[0], register }}>{children(ids.length > 0)}</DismissContext.Provider>
}

export function useDialogDismissSlot() {
  const scope = useContext(DismissContext)
  const register = scope?.register
  const id = useId()
  useClientLayoutEffect(() => register?.(id), [id, register])
  return !scope?.first || scope.first === id
}
