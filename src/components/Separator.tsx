import { forwardRef } from 'react'
import { Divider, type DividerProps } from './Divider'

export type SeparatorProps = DividerProps

/** Compatibility name for Divider. A bare Separator is decorative and has no outer spacing. */
export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(function Separator({ decorative = true, spacing = 'none', ...props }, ref) {
  return <Divider decorative={decorative} spacing={spacing} {...props} ref={ref} />
})
