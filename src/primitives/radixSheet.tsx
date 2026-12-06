import { forwardRef } from 'react'
import { DialogContent, type DialogContentProps } from './radixDialog'
import { panelHeaderAttributes, panelWidthStyle, type SheetPresentationProps } from '../components/panelPresentation'
import '../styles/sheet.css'

export { Dialog as Sheet, Dialog as SheetRoot, DialogTrigger as SheetTrigger, DialogClose as SheetClose,
  DialogPortal as SheetPortal, DialogOverlay as SheetOverlay, DialogHeader as SheetHeader, DialogBody as SheetBody,
  DialogFooter as SheetFooter, DialogTitle as SheetTitle, DialogDescription as SheetDescription } from './radixDialog'
export interface SheetContentProps extends DialogContentProps, SheetPresentationProps {}
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent({side = 'right', variant = 'docked', width, closePosition, titlePosition, style, ...props}, ref) {
  return <DialogContent {...props} ref={ref} data-forge-sheet="" data-side={side} data-variant={variant} {...panelHeaderAttributes(closePosition, titlePosition)} style={panelWidthStyle(width, style)} />
})
