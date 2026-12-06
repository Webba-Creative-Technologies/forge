import { forwardRef, useContext, type ComponentPropsWithoutRef, type ComponentPropsWithRef } from 'react'
import { AlertDialog as Primitive } from '@base-ui/react/alert-dialog'
import { AlertDialogIntentContext } from '../components/alertDialogIntent'
import { Button, type ButtonProps } from '../components/Button'
import { Button as BaseButton } from './baseButton'
import { useAlertDialogEntrance } from '../hooks/useAlertDialogEntrance'
import type { AlertDialogPresentationProps } from '../components/AlertDialogParts'
import { styledPart } from './styledPart'
import { withAlertDialogWidth, contentStyle, descriptionStyle, overlayStyle, titleStyle } from './alertDialogStyles'

export { AlertDialogHeader, AlertDialogMedia, AlertDialogFooter } from '../components/AlertDialogParts'
export const AlertDialog = Primitive.Root
export const AlertDialogPortal = Primitive.Portal
export const AlertDialogOverlay: typeof Primitive.Backdrop = styledPart(Primitive.Backdrop, 'alert-dialog-overlay', overlayStyle)
const Surface: typeof Primitive.Popup = styledPart(Primitive.Popup, 'alert-dialog-content', contentStyle)

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<typeof Primitive.Popup>, AlertDialogPresentationProps {
  /** Mark an irreversible action and default its confirmation button to the danger variant. */
  destructive?: boolean
  portalProps?: ComponentPropsWithoutRef<typeof Primitive.Portal>
}
export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(function AlertDialogContent(
  { size = 'default', width, entrance = 'slide', destructive = false, portalProps, style, ...props }, ref
) {
  const panelRef = useAlertDialogEntrance(entrance, ref)
  return <Primitive.Portal {...portalProps}>
    <AlertDialogOverlay />
    <AlertDialogIntentContext.Provider value={destructive}>
      <Surface {...props} ref={panelRef} style={withAlertDialogWidth(width, style)} data-forge-alert-dialog="" data-destructive={destructive || undefined} data-size={size} data-slot="alert-dialog-content" />
    </AlertDialogIntentContext.Provider>
  </Primitive.Portal>
})
export const AlertDialogTitle: typeof Primitive.Title = styledPart(Primitive.Title, 'alert-dialog-title', titleStyle, { 'data-slot': 'alert-dialog-title' })
export const AlertDialogDescription: typeof Primitive.Description = styledPart(Primitive.Description, 'alert-dialog-description', descriptionStyle, { 'data-slot': 'alert-dialog-description' })

export const AlertDialogTrigger: typeof Primitive.Trigger = styledPart(Primitive.Trigger, 'alert-dialog-trigger', {}, {
  'data-slot': 'alert-dialog-trigger',
  render: ({ children, ...dom }: ComponentPropsWithRef<'button'>) => <Button {...dom} variant="secondary">{children}</Button>
})
type CloseProps = ComponentPropsWithoutRef<typeof Primitive.Close> & Pick<ButtonProps, 'variant' | 'tone' | 'size'>

function closePart(slot: string, appearance: ButtonProps['variant']) {
  return forwardRef<HTMLButtonElement, CloseProps>(function DialogButton({ variant = appearance, tone, size, ...props }, ref) {
    return <Primitive.Close render={({ children, ...dom }) => <Button {...dom} variant={variant} tone={tone} size={size}>{children}</Button>}
      {...props} ref={ref} data-slot={slot} />
  })
}
export const AlertDialogCancel = closePart('alert-dialog-cancel', 'secondary')
export const AlertDialogAction = forwardRef<HTMLButtonElement, CloseProps & { focusableWhenDisabled?: boolean }>(
  function AlertDialogAction(actionProps, ref) {
    const destructive = useContext(AlertDialogIntentContext)
    const { disabled, focusableWhenDisabled, nativeButton, variant = destructive ? 'danger' : 'primary',
      tone, size, render, className, style, ...props } = actionProps
    return <Primitive.Close {...props} ref={ref} nativeButton={nativeButton} data-slot="alert-dialog-action"
      disabled={disabled && !focusableWhenDisabled}
      render={dom => <BaseButton {...dom} render={render} nativeButton={nativeButton} variant={variant} tone={tone}
        size={size} disabled={disabled} focusableWhenDisabled={focusableWhenDisabled} style={style} className={className} />} />
  }
)
