import { createContext } from 'react'

export const CardSurfaceContext = createContext<'secondary' | 'tertiary' | null>(null)
