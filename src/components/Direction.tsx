import { createContext, forwardRef, useContext, type ReactNode, type HTMLAttributes } from 'react'

export type TextDirection = 'ltr' | 'rtl'

export interface DirectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  dir: TextDirection
}

const DirectionContext = createContext<TextDirection | undefined>(undefined)

export interface DirectionProviderProps {
  children?: ReactNode
  /** Reading direction for descendant Forge components. */
  direction?: TextDirection
  dir?: TextDirection
}

export function DirectionProvider({ direction, dir, children }: DirectionProviderProps) {
  const inherited = useDirection()
  return <DirectionContext.Provider value={direction ?? dir ?? inherited}>{children}</DirectionContext.Provider>
}

export function useDirection(): TextDirection {
  return useOptionalDirection() ?? 'ltr'
}

export function useOptionalDirection() {
  return useContext(DirectionContext)
}

export const Direction = forwardRef<HTMLDivElement, DirectionProps>(function Direction({ dir, ...props }, ref) {
  return (
    <DirectionContext.Provider value={dir}>
      <div {...props} ref={ref} dir={dir} />
    </DirectionContext.Provider>
  )
})
