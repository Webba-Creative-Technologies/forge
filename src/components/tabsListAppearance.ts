import { clsx } from 'clsx'
import type { ExtraClass } from './variantClasses'

export interface TabsListAppearance {
  variant?: 'default' | 'line' | null
  /** Extend the horizontal line to the available width. The tabs retain their intrinsic widths. */
  stretchLine?: boolean
}
export function tabsListVariants({ variant = 'default', stretchLine = true, class: extra, className }: TabsListAppearance & ExtraClass = {}) {
  return clsx('forge-tabs-list', variant && 'forge-tabs-list-' + variant, !stretchLine && 'forge-tabs-line-fit', extra, className)
}
