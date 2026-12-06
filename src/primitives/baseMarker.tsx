import { forwardRef, isValidElement } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { markerChildren, type MarkerProps, type MarkerVariant } from '../components/Marker'
import '../styles/marker.css'

type MarkerState = { slot: 'marker'; variant: MarkerVariant | null }
type Props = Omit<useRender.ComponentProps<'div', MarkerState>, 'children'> & Pick<MarkerProps, 'variant' | 'children'>
export const Marker = forwardRef<HTMLElement, Props>(function Marker({ variant = 'default', children, render, ...props }, ref) {
  const appearance = variant
  return useRender({
    defaultTagName: 'div', render, ref, state: { slot: 'marker', variant: appearance },
    props: {
      ...(isValidElement(render) && render.type === 'button' && { type: 'button' }),
      role: !render && (props['aria-label'] || props['aria-labelledby']) ? 'group' : undefined,
      ...props, 'data-forge-part': 'marker', children: markerChildren(children),
    },
  })
})
export { MarkerContent, MarkerIcon } from '../components/Marker'
