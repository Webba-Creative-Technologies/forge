import { forwardRef, type ComponentPropsWithoutRef } from 'react'

export const DrawerHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DrawerHeader(props, ref) {
  return <div data-forge-part="drawer-header" {...props} ref={ref} />
})
export const DrawerFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DrawerFooter(props, ref) {
  return <div data-forge-part="drawer-footer" {...props} ref={ref} />
})
export const DrawerBody = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DrawerBody(props, ref) {
  return <div data-forge-part="drawer-body" {...props} ref={ref} />
})
