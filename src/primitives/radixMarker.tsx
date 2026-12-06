import { Children, forwardRef, type ReactElement } from 'react'
import { Marker as NativeMarker, type MarkerProps } from '../components/Marker'

type Props = Omit<MarkerProps, 'render'> & { asChild?: boolean }
export const Marker = forwardRef<HTMLElement, Props>(function Marker({ asChild, children, ...props }, ref) {
  if (!asChild) return <NativeMarker {...props} ref={ref}>{children}</NativeMarker>
  const child = Children.only(children) as ReactElement
  return <NativeMarker {...props} ref={ref} render={child} />
})
export { MarkerContent, MarkerIcon } from '../components/Marker'
