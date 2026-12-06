import { forwardRef } from 'react'
import { Dialog, type DialogProps } from './ariaDialog'
import { panelHeaderAttributes, panelWidthStyle, type SheetPresentationProps } from '../components/panelPresentation'
import '../styles/sheet.css'

export type { DialogProps as SheetPrimitiveProps, DialogTriggerProps as SheetTriggerPrimitiveProps } from 'react-aria-components'
export { DialogTrigger as SheetTrigger, DialogClose as SheetClose, DialogOverlay as SheetOverlay,
  DialogHeader as SheetHeader, DialogBody as SheetBody, DialogFooter as SheetFooter, DialogTitle as SheetTitle,
  DialogDescription as SheetDescription } from './ariaDialog'
export interface SheetContentProps extends DialogProps, SheetPresentationProps {}
export const Sheet = forwardRef<HTMLElement, SheetContentProps>(function Sheet({side = 'right', variant = 'docked', width, closePosition, titlePosition, modalProps, ...props}, ref) {
  const surface = {...modalProps, ...panelHeaderAttributes(closePosition, titlePosition), 'data-forge-sheet': '', 'data-side': side, 'data-variant': variant,
    style: panelWidthStyle(width, modalProps?.style) }
  return <Dialog {...props} modalProps={surface} ref={ref} />
})
export const SheetContent = Sheet
