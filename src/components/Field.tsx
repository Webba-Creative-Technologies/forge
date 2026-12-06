import {
  cloneElement, forwardRef, type AriaAttributes, type FieldsetHTMLAttributes, type HTMLAttributes, type LabelHTMLAttributes,
  type ReactElement, type ReactNode,
} from 'react'
import { mergeDescriptions, useFieldIds } from '../hooks/useFieldControl'
import { Label } from './Typography'
import '../styles/field.css'

export interface FieldControlProps {
  id?: string
  required?: boolean
  disabled?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: AriaAttributes['aria-invalid']
}

export interface LabeledFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  label: ReactNode
  description?: ReactNode
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  controlId?: string
  orientation?: 'vertical' | 'horizontal' | 'responsive' | null
  /** Single labelable control, or a function for controls that need an explicit prop mapping. */
  children: ReactElement<FieldControlProps> | ((props: FieldControlProps) => ReactNode)
}

function hasContent(value: ReactNode) {
  return value != null && typeof value !== 'boolean' && value !== ''
}

const LabeledField = forwardRef<HTMLDivElement, LabeledFieldProps>(function LabeledField({
  label, description, error, required, disabled, controlId, orientation = 'vertical', children, style, ...props
}, ref) {
  const control = typeof children === 'function' ? undefined : children.props
  const ids = useFieldIds(controlId ?? control?.id)
  const isRequired = required ?? control?.required
  const isDisabled = disabled ?? control?.disabled
  const hasError = hasContent(error)
  const hasDescription = hasContent(description)
  const controlProps: FieldControlProps = {
    id: ids.id,
    required: isRequired,
    disabled: isDisabled,
    'aria-invalid': hasError ? true : control?.['aria-invalid'],
    'aria-describedby': mergeDescriptions(control?.['aria-describedby'],
      hasDescription ? ids.hintId : undefined, hasError ? ids.errorId : undefined),
  }
  const invalid = controlProps['aria-invalid']

  return (
    <div {...props} ref={ref} data-slot="field" data-labeled="" data-orientation={orientation}
      {...(isDisabled !== undefined && { 'data-disabled': isDisabled || undefined })}
      data-invalid={Boolean(invalid && invalid !== 'false') || undefined} style={style}>
      <Label htmlFor={ids.id} required={isRequired} style={{ margin: 0 }}>{label}</Label>
      <div data-slot="field-control">
        {typeof children === 'function' ? children(controlProps) : cloneElement(children, controlProps)}
        {hasDescription && <FieldDescription id={ids.hintId}>{description}</FieldDescription>}
        {hasError && <FieldError id={ids.errorId}>{error}</FieldError>}
      </div>
    </div>
  )
})

export interface ComposedFieldProps extends HTMLAttributes<HTMLDivElement> {
  label?: undefined
  orientation?: 'vertical' | 'horizontal' | 'responsive' | null
}
export type FieldProps = LabeledFieldProps | ComposedFieldProps

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(props, ref) {
  if (props.label !== undefined || typeof props.children === 'function') {
    return <LabeledField {...props as LabeledFieldProps} ref={ref} />
  }
  const { orientation = 'vertical', label, ...dom } = props as ComposedFieldProps
  return <div {...dom} ref={ref} role={dom.role ?? 'group'} data-slot="field" data-orientation={orientation} />
})

export const FieldSet = forwardRef<HTMLFieldSetElement, FieldsetHTMLAttributes<HTMLFieldSetElement>>(function FieldSet(props, ref) {
  return <fieldset {...props} ref={ref} data-slot="field-set" />
})
export const FieldLegend = forwardRef<HTMLLegendElement, HTMLAttributes<HTMLLegendElement> & { variant?: 'legend' | 'label' }>(function FieldLegend({ variant = 'legend', ...props }, ref) {
  return <legend {...props} ref={ref} data-slot="field-legend" data-variant={variant} />
})
export const FieldGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FieldGroup(props, ref) {
  return <div {...props} ref={ref} data-slot="field-group" />
})
export const FieldContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FieldContent(props, ref) {
  return <div {...props} ref={ref} data-slot="field-content" />
})
export const FieldLabel = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(function FieldLabel(props, ref) {
  return <label {...props} ref={ref} data-slot="field-label" />
})
export const FieldTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FieldTitle(props, ref) {
  return <div {...props} ref={ref} data-slot="field-title" />
})
export const FieldDescription = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FieldDescription(props, ref) {
  return <div {...props} ref={ref} data-slot="field-description" />
})
export const FieldSeparator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FieldSeparator({ children, ...props }, ref) {
  return <div role="separator" {...props} ref={ref} data-slot="field-separator">{children && <span>{children}</span>}</div>
})
export interface FieldErrorProps extends HTMLAttributes<HTMLDivElement> {
  errors?: ReadonlyArray<{ message?: string } | undefined>
}
export const FieldError = forwardRef<HTMLDivElement, FieldErrorProps>(function FieldError({ children, errors, role = 'alert', ...props }, ref) {
  const messages = [...new Set((errors ?? []).map(error => error?.message?.trim()).filter((message): message is string => Boolean(message)))]
  const content = children ?? (messages.length === 1 ? messages[0] : messages.length > 1 ? <ul>{messages.map(message => <li key={message}>{message}</li>)}</ul> : null)
  return hasContent(content) ? <div {...props} ref={ref} role={role} data-slot="field-error">{content}</div> : null
})
