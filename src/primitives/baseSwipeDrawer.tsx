import { createContext, forwardRef, useContext, type ComponentPropsWithoutRef } from 'react'
import { Drawer as Base } from '@base-ui/react/drawer'
import { DialogDismissScope, useDialogDismissSlot } from '../components/dialogDismissContext'
import { panelHeaderAttributes, panelWidthStyle, type PanelPresentationProps } from '../components/panelPresentation'
import '../styles/swipe-drawer.css'

type Direction = NonNullable<Base.Root.Props['swipeDirection']>
const sides = { up: 'top', down: 'bottom', left: 'left', right: 'right' } as const
const DrawerContext = createContext<{ direction: Direction; handle: boolean; overlay: boolean; snaps: boolean } | null>(null)
export function Drawer({ swipeDirection = 'down', showSwipeHandle = false, modal = true, children, ...props }: Base.Root.Props & { showSwipeHandle?: boolean }) {
  return <DrawerContext.Provider value={{ direction: swipeDirection, handle: showSwipeHandle, overlay: modal === true, snaps: Boolean(props.snapPoints?.length) }}>
    <Base.Root swipeDirection={swipeDirection} modal={modal} {...props}>{children}</Base.Root>
  </DrawerContext.Provider>
}
export const DrawerTrigger = Base.Trigger
const DrawerPortal = Base.Portal
export const DrawerClose = forwardRef<HTMLButtonElement, Base.Close.Props>(function DrawerClose(props, ref) {
  return useDialogDismissSlot() ? <Base.Close ref={ref} data-forge-part="drawer-close" {...props} /> : null
})
const DrawerOverlay = forwardRef<HTMLDivElement, Base.Backdrop.Props>(function DrawerOverlay(props, ref) {
  return <Base.Backdrop ref={ref} data-forge-part="drawer-overlay" {...props} />
})
export const DrawerSwipeHandle = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DrawerSwipeHandle(props, ref) {
  return <div data-forge-part="drawer-handle" aria-hidden="true" {...props} ref={ref} />
})
export const DrawerContent = forwardRef<HTMLDivElement, Base.Popup.Props & PanelPresentationProps>(function DrawerContent({
  children, variant = 'docked', width, closePosition, titlePosition, style, ...props
}, ref) {
  const drawer = useContext(DrawerContext)
  if (!drawer) throw new Error('Wrap DrawerContent in Drawer.')
  return <DrawerPortal>{drawer.overlay && <DrawerOverlay />}
    <Base.Viewport data-forge-part="drawer-viewport" data-floating-snaps={drawer.snaps && variant === 'floating' ? '' : undefined}>
      <Base.Popup ref={ref} data-forge-part="drawer-panel" data-base-drawer="" data-side={sides[drawer.direction]}
        data-variant={variant} {...panelHeaderAttributes(closePosition, titlePosition)} data-snaps={drawer.snaps || undefined} style={panelWidthStyle(width, style)} {...props}>
        {drawer.handle && <DrawerSwipeHandle />}
        <Base.Content data-forge-part="drawer-inner"><DialogDismissScope>{() => children}</DialogDismissScope></Base.Content>
      </Base.Popup>
    </Base.Viewport>
  </DrawerPortal>
})
export const DrawerTitle = forwardRef<HTMLHeadingElement, Base.Title.Props>(function DrawerTitle(props, ref) {
  return <Base.Title ref={ref} data-forge-part="drawer-title" {...props} />
})
export const DrawerDescription = forwardRef<HTMLParagraphElement, Base.Description.Props>(function DrawerDescription(props, ref) {
  return <Base.Description ref={ref} data-forge-part="drawer-description" {...props} />
})
export { DrawerHeader, DrawerBody, DrawerFooter } from '../components/drawerLayout'
