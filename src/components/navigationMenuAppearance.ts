import { clsx } from 'clsx'
import type { ExtraClass } from './variantClasses'

export function navigationMenuTriggerStyle({ class: extra, className }: ExtraClass = {}) {
  return clsx('forge-navigation-menu-trigger', extra, className)
}
