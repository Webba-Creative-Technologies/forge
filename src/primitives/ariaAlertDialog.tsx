import { forwardRef, useContext, type ComponentPropsWithoutRef } from 'react'
import { Button as AriaButton, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components/Modal'
import { Text } from 'react-aria-components/Text'
import { AlertDialogIntentContext } from '../components/alertDialogIntent'
import { Button, type ButtonProps } from '../components/Button'
import { useAlertDialogEntrance } from '../hooks/useAlertDialogEntrance'
import type { AlertDialogPresentationProps } from '../components/AlertDialogParts'
import { styledPart } from './styledPart'
import { modalClassName } from './ariaModalClassName'
import { withAlertDialogWidth, contentStyle, descriptionStyle, overlayStyle, titleStyle } from './alertDialogStyles'

export { AlertDialogHeader, AlertDialogMedia, AlertDialogFooter } from '../components/AlertDialogParts'
export const AlertDialogOverlay: typeof ModalOverlay = styledPart(ModalOverlay, 'alert-dialog-overlay', overlayStyle)
const Surface: typeof Modal = styledPart(Modal, 'alert-dialog-content', contentStyle)
type OverlayProps = ComponentPropsWithoutRef<typeof ModalOverlay>
interface DialogSurfaceProps extends Omit<ComponentPropsWithoutRef<typeof Dialog>, 'style'>,
  Omit<OverlayProps, keyof ComponentPropsWithoutRef<typeof Dialog>>, AlertDialogPresentationProps {
  style?: OverlayProps['style']
  /** Mark an irreversible action and default its confirmation button to the danger variant. */
  destructive?: boolean
  overlayProps?: ComponentPropsWithoutRef<typeof ModalOverlay>
  modalProps?: ComponentPropsWithoutRef<typeof Modal>
}
const DialogSurface = forwardRef<HTMLElement, DialogSurfaceProps>(function DialogSurface(
  { size = 'default', width, entrance = 'slide', destructive = false, overlayProps, modalProps, style, className, isOpen, defaultOpen, onOpenChange, isDismissable,
    isKeyboardDismissDisabled, shouldCloseOnInteractOutside, isEntering, isExiting, onEnter, onExit,
    UNSTABLE_portalContainer, UNSTABLE_deferUntilEntered, UNSTABLE_overrideFocus, ...props }, ref
) {
  const entranceRef = useAlertDialogEntrance(entrance)
  const sectionStyle = typeof style !== 'function' ? style : undefined
  return <AlertDialogOverlay {...{ isOpen, defaultOpen, onOpenChange, isDismissable, isKeyboardDismissDisabled,
    shouldCloseOnInteractOutside, isEntering, isExiting, onEnter, onExit, UNSTABLE_portalContainer,
    UNSTABLE_deferUntilEntered, UNSTABLE_overrideFocus }} style={sectionStyle ? undefined : style} {...overlayProps}>
    <Surface {...modalProps} ref={entranceRef} style={withAlertDialogWidth(width, modalProps?.style)}
      data-forge-alert-dialog="" data-destructive={destructive || undefined} data-size={size} data-slot="alert-dialog-content">
      <AlertDialogIntentContext.Provider value={destructive}>
        <Dialog {...props} className={className} style={sectionStyle} data-slot="alert-dialog" role="alertdialog" ref={ref} />
      </AlertDialogIntentContext.Provider>
    </Surface>
  </AlertDialogOverlay>
})

type SemanticProps = ComponentPropsWithoutRef<typeof Dialog>
export interface AlertDialogProps extends Omit<OverlayProps, 'children' | 'className'>,
  Pick<SemanticProps, 'children' | 'className' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'>, AlertDialogPresentationProps {
  /** Mark an irreversible action and default its confirmation button to the danger variant. */
  destructive?: boolean
  overlayProps?: Omit<OverlayProps, 'children'>
  modalProps?: ComponentPropsWithoutRef<typeof Modal>
  dialogProps?: Omit<SemanticProps, 'children'>
}
export const AlertDialog = forwardRef<HTMLElement, AlertDialogProps>(function AlertDialog(props, ref) {
  const { children, size, width, entrance, destructive, className, modalProps, overlayProps, dialogProps, 'aria-label': label,
    'aria-labelledby': labelledBy, 'aria-describedby': describedBy, ...overlay } = props
  return <DialogSurface {...dialogProps} aria-label={dialogProps?.['aria-label'] ?? label}
    aria-labelledby={dialogProps?.['aria-labelledby'] ?? labelledBy} aria-describedby={dialogProps?.['aria-describedby'] ?? describedBy}
    size={size} width={width} entrance={entrance} destructive={destructive} modalProps={{ ...modalProps, className: modalClassName(className, modalProps?.className) }}
    overlayProps={{ ...overlay, ...overlayProps }} ref={ref}>{children}</DialogSurface>
})
export const AlertDialogTitle: typeof Heading = styledPart(Heading, 'alert-dialog-title', titleStyle, { slot: 'title', 'data-slot': 'alert-dialog-title' })
export const AlertDialogDescription: typeof Text = styledPart(Text, 'alert-dialog-description', descriptionStyle, { slot: 'description', 'data-slot': 'alert-dialog-description' })

type ButtonPartProps = ComponentPropsWithoutRef<typeof AriaButton> & Pick<ButtonProps, 'variant' | 'tone' | 'size'>
function buttonPart(name: string, appearance: ButtonProps['variant'], closes: boolean) {
  return forwardRef<HTMLButtonElement, ButtonPartProps>(function DialogButton(buttonProps, ref) {
    const destructive = useContext(AlertDialogIntentContext) && name === 'alert-dialog-action'
    const { variant = destructive ? 'danger' : appearance, tone, size, ...props } = buttonProps
    return <AriaButton slot={closes ? 'close' : undefined} autoFocus={name === 'alert-dialog-cancel'}
      render={({ children, ...dom }) => <Button {...dom} variant={variant} tone={tone} size={size}>{children}</Button>}
      {...props} ref={ref} data-slot={name} />
  })
}
export const AlertDialogTrigger = DialogTrigger
export const AlertDialogCancel = buttonPart('alert-dialog-cancel', 'secondary', true)
export const AlertDialogAction = buttonPart('alert-dialog-action', 'primary', true)
