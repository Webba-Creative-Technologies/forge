import { forwardRef, type ComponentPropsWithoutRef, type ComponentRef, type Ref } from 'react'
import { Link, type LinkProps } from 'react-aria-components/Link'
import { Separator, type SeparatorProps } from 'react-aria-components/Separator'
import type { ItemAppearance } from '../components/Item'

export type ItemProps = ItemAppearance & ((LinkProps & { href: string | undefined }) | ComponentPropsWithoutRef<'div'>)
export const Item = forwardRef<HTMLElement, ItemProps>(function Item({ variant = 'default', size = 'default', ...props }, ref) {
  if ('href' in props) return <Link {...props} ref={ref as Ref<HTMLAnchorElement>} data-slot="item" data-variant={variant} data-size={size} />
  return <div {...props} ref={ref as Ref<HTMLDivElement>} data-slot="item" data-variant={variant} data-size={size} />
})
export const ItemSeparator = forwardRef<ComponentRef<typeof Separator>, SeparatorProps>(function ItemSeparator({ orientation = 'horizontal', ...props }, ref) {
  return <Separator {...props} orientation={orientation} ref={ref} data-slot="item-separator" />
})
