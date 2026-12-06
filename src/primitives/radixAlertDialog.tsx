import { forwardRef, useContext, type ComponentPropsWithoutRef } from 'react'
import { AlertDialog as Primitive } from 'radix-ui'
import { AlertDialogIntentContext } from '../components/alertDialogIntent'
import { Button, type ButtonProps } from '../components/Button'
import { useAlertDialogEntrance } from '../hooks/useAlertDialogEntrance'
import type { AlertDialogPresentationProps } from '../components/AlertDialogParts'
import { styledPart } from './styledPart'
import { withAlertDialogWidth, contentStyle, descriptionStyle, overlayStyle, titleStyle } from './alertDialogStyles'

export { AlertDialogHeader, AlertDialogMedia, AlertDialogFooter } from '../components/AlertDialogParts'
export const AlertDialog = Primitive.Root
export const AlertDialogPortal = Primitive.Portal
export const AlertDialogOverlay: typeof Primitive.Overlay = styledPart(Primitive.Overlay, 'alert-dialog-overlay', overlayStyle)
const Surface: typeof Primitive.Content = styledPart(Primitive.Content, 'alert-dialog-content', contentStyle)

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<typeof Primitive.Content>, AlertDialogPresentationProps {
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

type ButtonPartProps = ComponentPropsWithoutRef<typeof Primitive.Action> & Pick<ButtonProps, 'variant' | 'tone' | 'size'>

function buttonPart(Part: typeof Primitive.Action, slot: string, appearance: ButtonProps['variant']) {
  return forwardRef<HTMLButtonElement, ButtonPartProps>(function DialogButton(buttonProps, ref) {
    const destructive = useContext(AlertDialogIntentContext) && slot === 'alert-dialog-action'
    const { variant = destructive ? 'danger' : appearance, tone, size, asChild, children, ...props } = buttonProps
    return <Part {...props} ref={ref} asChild data-slot={slot}>
      {asChild ? children : <Button variant={variant} tone={tone} size={size}>{children}</Button>}
    </Part>
  })
}
export const AlertDialogTrigger = buttonPart(Primitive.Trigger, 'alert-dialog-trigger', 'secondary')
export const AlertDialogCancel = buttonPart(Primitive.Cancel, 'alert-dialog-cancel', 'secondary')
export const AlertDialogAction = buttonPart(Primitive.Action, 'alert-dialog-action', 'primary')
