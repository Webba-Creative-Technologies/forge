import { forwardRef } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { Separator } from '@base-ui/react/separator'
import type { ItemAppearance } from '../components/Item'

type ItemState = { slot: 'item'; variant: Exclude<ItemAppearance['variant'], undefined>; size: Exclude<ItemAppearance['size'], undefined> }
export type ItemProps = useRender.ComponentProps<'div', ItemState> & ItemAppearance
export const Item = forwardRef<HTMLDivElement, ItemProps>(function Item({ render, variant = 'default', size = 'default', ...props }, ref) {
  return useRender({ defaultTagName: 'div', render, ref, props, state: { slot: 'item', variant, size } })
})
export const ItemSeparator = forwardRef<HTMLDivElement, Separator.Props>(function ItemSeparator({ orientation = 'horizontal', ...props }, ref) {
  return <Separator {...props} orientation={orientation} ref={ref} data-slot="item-separator" />
})
