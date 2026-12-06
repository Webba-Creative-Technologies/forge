import { type ReactNode } from 'react'
import { Direction } from 'radix-ui'
import { DirectionProvider as ForgeDirectionProvider, type TextDirection } from '../components/Direction'

export interface DirectionProviderProps {
  children?: ReactNode
  dir?: TextDirection
  direction?: TextDirection
}
export function DirectionProvider({ direction, dir, children }: DirectionProviderProps) {
  const resolved = Direction.useDirection(direction ?? dir)
  return <Direction.DirectionProvider dir={resolved}><ForgeDirectionProvider direction={resolved}>{children}</ForgeDirectionProvider></Direction.DirectionProvider>
}
export const useDirection = Direction.useDirection
