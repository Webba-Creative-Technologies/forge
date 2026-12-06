import { createContext, forwardRef, useContext, useState, type ComponentProps, type ComponentPropsWithoutRef } from 'react'
import { Drawer as Vaul } from 'vaul'
import { Root as RadixDialog } from '@radix-ui/react-dialog'
import { DialogDismissScope, useDialogDismissSlot } from './dialogDismissContext'
import { panelHeaderAttributes, panelWidthStyle, type PanelPresentationProps } from './panelPresentation'
import '../styles/swipe-drawer.css'

type SwipeDirection = 'up' | 'right' | 'down' | 'left'
type DrawerSide = 'top' | 'right' | 'bottom' | 'left'
const sides: Record<SwipeDirection, DrawerSide> = { up: 'top', right: 'right', down: 'bottom', left: 'left' }
const DrawerContext = createContext<{ side: DrawerSide; handle: boolean; modal: boolean; snaps: boolean } | null>(null)

export type SwipeDrawerProps = ComponentProps<typeof Vaul.Root> & { swipeDirection?: SwipeDirection; showSwipeHandle?: boolean }

/** Compound swipe drawer. The existing compact Sheet API is available separately. */
export function Drawer({ direction, swipeDirection = 'down', showSwipeHandle = false, modal = true,
  open, defaultOpen = false, onOpenChange, children, ...props }: SwipeDrawerProps) {
  const parent = useContext(DrawerContext)
  const Primitive = parent ? Vaul.NestedRoot : Vaul.Root
  const side = direction ?? sides[swipeDirection]
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const visible = open ?? internalOpen
  function changeOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  return <DrawerContext.Provider value={{ side, handle: showSwipeHandle, modal, snaps: Boolean(props.snapPoints?.length) }}>
    <Primitive {...props} direction={side} modal={modal} open={visible} onOpenChange={changeOpen}>
      {/* Vaul 1.1.2 keeps its Radix root modal even when it unlocks background pointer events. */}
      {modal ? children : <RadixDialog modal={false} open={visible} onOpenChange={changeOpen}>{children}</RadixDialog>}
    </Primitive>
  </DrawerContext.Provider>
}

export const DrawerTrigger = Vaul.Trigger
const DrawerPortal = Vaul.Portal
const DrawerOverlay = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Vaul.Overlay>>(function DrawerOverlay(props, ref) {
  return <Vaul.Overlay ref={ref} data-forge-part="drawer-overlay" {...props} />
})
export const DrawerSwipeHandle = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Vaul.Handle>>(function DrawerSwipeHandle({ onMouseDown, ...props }, ref) {
  return <Vaul.Handle ref={ref} data-forge-part="drawer-handle" aria-hidden="true" {...props}
    onMouseDown={event => {
      // Keep WebKit's native HTML drag from taking over the handle's pointer stream.
      event.preventDefault()
      onMouseDown?.(event)
    }} />
})
export const DrawerClose = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Vaul.Close>>(function DrawerClose(props, ref) {
  return useDialogDismissSlot() ? <Vaul.Close ref={ref} data-forge-part="drawer-close" {...props} /> : null
})

export const DrawerContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Vaul.Content> & PanelPresentationProps>(function DrawerContent({
  children, variant = 'docked', width, closePosition, titlePosition, style, ...props
}, ref) {
  const drawer = useContext(DrawerContext)
  if (!drawer) throw new Error('Wrap DrawerContent in Drawer.')
  const content = <Vaul.Content ref={ref} data-forge-part="drawer-panel" data-side={drawer.side} data-variant={variant} {...panelHeaderAttributes(closePosition, titlePosition)}
      data-snaps={drawer.snaps || undefined} style={panelWidthStyle(width, style)} {...props}>
      {drawer.handle && <DrawerSwipeHandle />}
      <DialogDismissScope>{() => children}</DialogDismissScope>
    </Vaul.Content>
  return <DrawerPortal>
    {drawer.modal && <DrawerOverlay />}
    {drawer.snaps && variant === 'floating'
      ? <div data-forge-part="drawer-viewport" data-floating-snaps="">{content}</div>
      : content}
  </DrawerPortal>
})
export { DrawerHeader, DrawerFooter, DrawerBody } from './drawerLayout'
export const DrawerTitle = forwardRef<HTMLHeadingElement, ComponentPropsWithoutRef<typeof Vaul.Title>>(function DrawerTitle(props, ref) {
  return <Vaul.Title ref={ref} data-forge-part="drawer-title" {...props} />
})
export const DrawerDescription = forwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<typeof Vaul.Description>>(function DrawerDescription(props, ref) {
  return <Vaul.Description ref={ref} data-forge-part="drawer-description" {...props} />
})
