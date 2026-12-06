import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Slot, Separator } from 'radix-ui'
import type { ItemAppearance } from '../components/Item'

export type ItemProps = ComponentPropsWithoutRef<'div'> & ItemAppearance & { asChild?: boolean }
export const Item = forwardRef<HTMLDivElement, ItemProps>(function Item({ asChild, variant = 'default', size = 'default', ...props }, ref) {
  const Root = asChild ? Slot.Root : 'div'
  return <Root {...props} ref={ref} data-slot="item" data-size={size} data-variant={variant} />
})
export const ItemSeparator = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Separator.Root>>(function ItemSeparator({ orientation = 'horizontal', ...props }, ref) {
  return <Separator.Root {...props} orientation={orientation} ref={ref} data-slot="item-separator" />
})
