import { CheckmarkCircle20Regular, ErrorCircle20Regular, Info20Regular, Warning20Regular } from '@fluentui/react-icons'
import { SpinnerIcon } from './SpinnerIcon'

const toastIcons = {
  success: CheckmarkCircle20Regular,
  error: ErrorCircle20Regular,
  warning: Warning20Regular,
  info: Info20Regular,
  loading: SpinnerIcon
}

export function ToastIcon({ type }: { type?: string }) {
  if (!type || !Object.prototype.hasOwnProperty.call(toastIcons, type)) return null
  const Icon = toastIcons[type as keyof typeof toastIcons]
  return <span aria-hidden="true" data-toast-icon={type}><Icon width={20} height={20} /></span>
}
