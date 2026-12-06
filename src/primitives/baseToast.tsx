import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Toast as P } from '@base-ui/react/toast'
import { Dismiss16Regular } from '@fluentui/react-icons'
import { Button } from './baseButton'
import { ToastIcon } from '../components/ToastIcon'
import { styledPart } from './styledPart'
import '../styles/toast.css'
import '../styles/base-toast.css'

export const createToastManager = P.createToastManager
export const useToastManager = P.useToastManager
export const toast = createToastManager()
export const ToastProvider = P.Provider
export const ToastPortal = P.Portal
export const ToastViewport: typeof P.Viewport = styledPart(P.Viewport, 'toast-viewport', {})
export const Toast: typeof P.Root = styledPart(P.Root, 'toast', {})
export const ToastContent: typeof P.Content = styledPart(P.Content, 'toast-content', {})
export const ToastTitle: typeof P.Title = styledPart(P.Title, 'toast-title', {})
export const ToastDescription: typeof P.Description = styledPart(P.Description, 'toast-description', {})
export const ToastAction = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof P.Action>>(function ToastAction(props, ref) {
  return <P.Action render={<Button type="button" variant="secondary" size="sm" compact style={{ height: 'auto', minHeight: 'var(--size-sm)' }} />} {...props} ref={ref} />
})

export const ToastClose = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof P.Close>>(function ToastClose({ children, ...props }, ref) {
  return (
    <P.Close aria-label="Close toast" render={<Button type="button" variant="ghost" size="icon-sm" />} {...props} ref={ref}>
      {children ?? <Dismiss16Regular aria-hidden="true" />}
    </P.Close>
  )
})

function ToastList() {
  const { toasts } = useToastManager()
  return toasts.map(item => (
    <Toast key={item.id} toast={item}>
      <ToastContent>
        <ToastIcon type={item.type} />
        <div data-toast-copy="">
          <ToastTitle />
          <ToastDescription />
          <ToastAction />
        </div>
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

export function Toaster({ toastManager = toast, children, ...props }: ComponentPropsWithoutRef<typeof ToastProvider>) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport><ToastList /></ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}
