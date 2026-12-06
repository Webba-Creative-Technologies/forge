import { Children, Fragment, forwardRef, isValidElement, type ReactNode } from 'react'
import { Sheet as CompactSheet, type SheetProps } from './Drawer'
import { Dialog, DialogContent, DialogPortal, DialogTrigger, type DialogContentProps } from './Dialog'
import { panelHeaderAttributes, panelWidthStyle, type SheetPresentationProps } from './panelPresentation'
import '../styles/sheet.css'

export { Dialog as SheetRoot, DialogPortal as SheetPortal, DialogOverlay as SheetOverlay, DialogTrigger as SheetTrigger,
  DialogClose as SheetClose, DialogHeader as SheetHeader, DialogBody as SheetBody, DialogFooter as SheetFooter,
  DialogTitle as SheetTitle, DialogDescription as SheetDescription } from './Dialog'
export type { SheetSide } from './panelPresentation'
export interface SheetContentProps extends DialogContentProps, SheetPresentationProps {}
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent({side = 'right', variant = 'docked', width, closePosition, titlePosition, style, ...props}, ref) {
  return <DialogContent {...props} ref={ref} data-forge-sheet="" data-side={side} data-variant={variant} {...panelHeaderAttributes(closePosition, titlePosition)} style={panelWidthStyle(width, style)} />
})

function containsSheetPart(children: ReactNode): boolean {
  return Children.toArray(children).some(child => isValidElement<{children?: ReactNode}>(child) &&
    (child.type === DialogTrigger || child.type === SheetContent || child.type === DialogPortal ||
      (child.type === Fragment && containsSheetPart(child.props.children))))
}

export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet({children, ...props}, ref) {
  if (containsSheetPart(children)) return <Dialog {...props}>{children}</Dialog>
  return <CompactSheet {...props} ref={ref}>{children}</CompactSheet>
})
