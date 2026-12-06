import { forwardRef, useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { Checkmark20Regular, Copy20Regular, ErrorCircle20Regular } from '@fluentui/react-icons'
import { Button, type ButtonSize } from './Button'
import { FieldLabel } from './Field'
import { InputGroup, InputGroupAddon, InputGroupInput } from './InputGroup'
import { useClipboardFeedback } from '../hooks/useClipboardFeedback'
import type { ButtonVariant } from '../types'
import '../styles/copy-button.css'

export interface CopyFeedbackProps {
  /** Called after the clipboard accepts the text. */
  onCopy?: () => void
  /** Called when the browser refuses the write or the Clipboard API is unavailable. */
  onCopyError?: (error: unknown) => void
  /** @default 'Copied!' */
  successLabel?: string
  /** @default 'Copy failed' */
  errorLabel?: string
  /** Duration of feedback in milliseconds. @default 2000 */
  timeout?: number
  disabled?: boolean
}

export interface CopyButtonProps extends CopyFeedbackProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onCopy' | 'type' | 'disabled'> {
  text: string
  children?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  variant?: 'icon' | 'button' | 'minimal'
  /** Appearance of the labeled button when variant="button". */
  buttonVariant?: ButtonVariant
  label?: string
}

const iconSizes: Record<'sm' | 'md' | 'lg', ButtonSize> = { sm: 'icon-sm', md: 'icon', lg: 'icon-lg' }
const minimalSizes: typeof iconSizes = { sm: 'icon-xs', md: 'icon-sm', lg: 'icon' }

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton({
  text, children, onCopy, onCopyError, size = 'md', variant = 'icon', buttonVariant = 'secondary',
  label = 'Copy', successLabel = 'Copied!', errorLabel = 'Copy failed', timeout = 2000,
  'aria-label': ariaLabel, title, onClick, ...props
}, ref) {
  const { status, copy } = useClipboardFeedback(text, timeout, onCopy, onCopyError)
  const feedback = status === 'copied' ? successLabel : status === 'failed' ? errorLabel : undefined
  const Icon = status === 'copied' ? Checkmark20Regular : status === 'failed' ? ErrorCircle20Regular : Copy20Regular
  const icon = <Icon aria-hidden="true" data-copy-icon="" />
  const labeled = variant === 'button'
  return <>
    <Button {...props} type="button" ref={ref} data-slot="copy-button" data-state={status} data-copy-variant={variant}
      variant={labeled ? buttonVariant : variant === 'minimal' ? 'ghost' : 'secondary'}
      size={labeled ? size : variant === 'minimal' ? minimalSizes[size] : iconSizes[size]}
      aria-label={feedback ?? ariaLabel ?? (labeled ? undefined : label)}
      title={feedback ?? title ?? (labeled ? undefined : label)}
      icon={icon}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) void copy()
      }}>
      {labeled ? feedback ?? children ?? label : null}
    </Button>
    <span role="status" className="forge-copy-status">{feedback}</span>
  </>
})

export interface CopyFieldProps extends CopyFeedbackProps {
  value: string
  label?: string
  /** Accessible name of the copy action. @default 'Copy' */
  copyLabel?: string
  size?: 'sm' | 'md'
  className?: string
  style?: CSSProperties
  /** ID of the read-only text field. */
  id?: string
  'aria-label'?: string
}

export const CopyField = forwardRef<HTMLInputElement, CopyFieldProps>(function CopyField({
  value, label, copyLabel = 'Copy', size = 'md', className, style, id, 'aria-label': ariaLabel, ...feedback
}, ref) {
  const generated = useId()
  const inputId = id ?? generated
  return <div data-slot="copy-field" data-size={size} className={className} style={style}>
    {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
    <InputGroup>
      <InputGroupInput id={inputId} ref={ref} value={value} readOnly aria-label={ariaLabel ?? (label ? undefined : 'Text to copy')} />
      <InputGroupAddon align="inline-end">
        <CopyButton {...feedback} text={value} variant="minimal" size={size} label={copyLabel} />
      </InputGroupAddon>
    </InputGroup>
  </div>
})
