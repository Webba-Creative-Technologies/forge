import { useCallback, useState, type HTMLAttributes, type RefObject } from 'react'

export interface OverlayOpenProps {
  /** Controlled visibility. Takes precedence over defaultOpen. */
  open?: boolean
  /** Initial visibility when open is omitted. */
  defaultOpen?: boolean
  /** Receives requested visibility changes from the component. */
  onOpenChange?: (open: boolean) => void
}

export interface DialogSurfaceProps extends OverlayOpenProps, Pick<HTMLAttributes<HTMLDivElement>,
  'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> {
  /** Element to focus first when the dialog opens. */
  initialFocusRef?: RefObject<HTMLElement | null>
}

export function useOverlayOpen({ open, defaultOpen = false, onOpenChange }: OverlayOpenProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const setOpen = useCallback((next: boolean) => {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }, [open, onOpenChange])
  const close = useCallback(() => setOpen(false), [setOpen])
  return { open: open ?? internalOpen, setOpen, close }
}

export function useDialogSurface({
  open,
  defaultOpen,
  onOpenChange,
  initialFocusRef,
  ...panel
}: DialogSurfaceProps) {
  const visibility = useOverlayOpen({ open, defaultOpen, onOpenChange })
  return { ...visibility, initialFocusRef, panel }
}
