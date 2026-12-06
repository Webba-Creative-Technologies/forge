import { clsx, type ClassValue } from 'clsx'
import type { BadgeVariant, ButtonVariant } from '../types'
import type { ButtonSize } from './Button'
import type { BadgeSize } from './Badge'
import type { MarkerVariant } from './Marker'
import '../styles/badge.css'
import '../styles/marker.css'
import '../styles/toggle-primitive.css'
import '../styles/variant-classes.css'

export type ExtraClass = { class?: ClassValue; className?: never } | { className?: ClassValue; class?: never }

export function badgeVariants({ variant = 'default', size, class: extra, className }: ExtraClass & {
  variant?: BadgeVariant | null; size?: BadgeSize | null
} = {}) {
  return clsx('forge-badge', variant && 'forge-badge-variant-' + variant, size && 'forge-badge-size-' + size, extra, className)
}

export function buttonVariants({ variant = 'default', size = 'default', class: extra, className }: ExtraClass & {
  variant?: ButtonVariant | null; size?: ButtonSize | null
} = {}) {
  return clsx('forge-button', variant && 'forge-button-variant-' + variant, size && 'forge-button-size-' + size, extra, className)
}

export function buttonGroupVariants({ orientation = 'horizontal', class: extra, className }: ExtraClass & {
  orientation?: 'horizontal' | 'vertical' | null
} = {}) {
  return clsx('forge-button-group', orientation && 'forge-button-group-' + orientation, extra, className)
}

export function markerVariants({ variant, class: extra, className }: ExtraClass & { variant?: MarkerVariant | null } = {}) {
  return clsx('forge-marker', variant && 'forge-marker-variant-' + variant, extra, className)
}

export function toggleVariants({ variant = 'default', size = 'default', class: extra, className }: ExtraClass & {
  variant?: 'default' | 'outline' | null; size?: 'default' | 'sm' | 'md' | 'lg' | null
} = {}) {
  return clsx('forge-toggle', variant && 'forge-toggle-variant-' + variant, size && 'forge-toggle-size-' + size, extra, className)
}
