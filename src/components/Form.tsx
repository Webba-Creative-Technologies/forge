import {
  cloneElement, createContext, Fragment, isValidElement, useCallback, useContext, useEffect,
  useRef, useState
} from 'react'
import type { FormEvent, FormHTMLAttributes, ReactNode } from 'react'
import { mergeDescriptions, useFieldIds } from '../hooks/useFieldControl'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { Field, FieldContent, FieldDescription, FieldError } from './Field'
import { Label } from './Typography'

export interface FormRule {
  required?: boolean | string
  minLength?: { value: number; message: string }
  maxLength?: { value: number; message: string }
  pattern?: { value: RegExp; message: string }
  validate?: (value: unknown) => string | true | Promise<string | true>
}

type Values = Record<string, unknown>
type Errors = Record<string, string | null>

interface RegisteredField {
  name: string
  wrapper: HTMLElement
  rules: () => FormRule | undefined
}

interface FormContextValue {
  values: Values
  errors: Errors
  setValue: (name: string, value: unknown) => void
  blurField: (name: string) => void
  registerField: (field: RegisteredField) => () => void
}

const FormContext = createContext<FormContextValue | null>(null)
const emptyValues: Values = {}
const controlsSelector = 'input:not([type="hidden"]), textarea, select, button, [tabindex]'

function fieldValue(values: Values, name: string) {
  return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : ''
}

function changedControlValue(value: unknown) {
  if (!value || typeof value !== 'object' || !('nativeEvent' in value) || !('currentTarget' in value)) return value
  const control = value.currentTarget as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
  if (control?.tagName === 'INPUT') {
    const input = control as HTMLInputElement
    if (input.type === 'checkbox') return input.checked
    if (input.type === 'file') return Array.from(input.files ?? [])
    return input.value
  }
  if (control?.tagName === 'SELECT') {
    const select = control as HTMLSelectElement
    return select.multiple ? Array.from(select.selectedOptions, option => option.value) : select.value
  }
  return control?.tagName === 'TEXTAREA' ? control.value : value
}

function isDisabled(field: RegisteredField) {
  const controls = Array.from(field.wrapper.querySelectorAll(controlsSelector))
  return controls.length > 0 && controls.every(control => control.matches(':disabled, [aria-disabled="true"]'))
}

async function validateField(rule: FormRule | undefined, value: unknown): Promise<string | null> {
  if (!rule) return null
  const text = String(value ?? '')
  if (rule.required && (value === false || text.trim() === '' || (Array.isArray(value) && value.length === 0))) {
    return typeof rule.required === 'string' ? rule.required : 'This field is required'
  }
  if (rule.minLength && text.length < rule.minLength.value) return rule.minLength.message
  if (rule.maxLength && text.length > rule.maxLength.value) return rule.maxLength.message
  if (rule.pattern && !new RegExp(rule.pattern.value).test(text)) return rule.pattern.message
  try {
    const message = await rule.validate?.(value)
    return typeof message === 'string' ? message : null
  } catch {
    return 'This field could not be validated. Try again.'
  }
}

function nativeValues(form: HTMLFormElement, submitter: HTMLElement | null) {
  const entries = new Map<string, FormDataEntryValue[]>()
  new FormData(form, submitter).forEach((value, name) => {
    const existing = entries.get(name)
    if (existing) existing.push(value)
    else entries.set(name, [value])
  })
  return Object.fromEntries(Array.from(entries, ([name, values]) => [name, values.length > 1 ? values : values[0]]))
}

export interface FormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'onSubmit' | 'onReset'> {
  /** Render a form layout directly or read pending while validating and submitting. */
  children: ReactNode | ((state: { pending: boolean }) => ReactNode)
  onSubmit: (values: Values) => void | Promise<void>
  initialValues?: Values
  values?: Values
  onValuesChange?: (values: Values) => void
  onReset?: (values: Values) => void
  onSubmitError?: (error: unknown) => void
  gap?: number | string
}

export function Form({
  children, onSubmit, initialValues = emptyValues, values: controlledValues,
  onValuesChange, onReset, onSubmitError, onChange, gap = '1rem', style, ...formProps
}: FormProps) {
  const [localValues, setLocalValues] = useState(initialValues)
  const values = controlledValues ?? localValues
  const latestValues = useRef(values)
  const fields = useRef(new Set<RegisteredField>())
  const knownNames = useRef(new Set<string>())
  const fieldValidation = useRef(new Map<string, object>())
  const touched = useRef(new Set<string>())
  const version = useRef(0)
  const running = useRef<{ submitting: boolean } | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState(false)
  const [focusError, setFocusError] = useState<RegisteredField | null>(null)

  const invalidate = useCallback(() => {
    version.current++
    if (running.current && !running.current.submitting) {
      running.current = null
      setBusy(false)
    }
  }, [])
  useEffect(() => () => {
    version.current++
    running.current = null
    fieldValidation.current.clear()
  }, [])

  useBrowserLayoutEffect(() => {
    const previous = latestValues.current
    const names = new Set([...Object.keys(previous), ...Object.keys(values)])
    for (const name of names) {
      if (!Object.is(fieldValue(previous, name), fieldValue(values, name))) {
        fieldValidation.current.delete(name)
        invalidate()
      }
    }
    latestValues.current = values
  }, [values, invalidate])
  useBrowserLayoutEffect(() => {
    if (!focusError) return
    const target = Array.from(focusError.wrapper.querySelectorAll<HTMLElement>(controlsSelector)).find(control =>
      control.tabIndex >= 0 && !control.matches(':disabled, [aria-disabled="true"]') && !control.closest('[inert]') && control.getClientRects().length > 0
    )
    target?.focus()
    setFocusError(null)
  }, [focusError])

  const registerField = useCallback((field: RegisteredField) => {
    fields.current.add(field)
    knownNames.current.add(field.name)
    if (running.current) invalidate()
    return () => {
      fields.current.delete(field)
      fieldValidation.current.delete(field.name)
      if (running.current) invalidate()
      if (![...fields.current].some(other => other.name === field.name)) {
        touched.current.delete(field.name)
        setErrors(previous => {
          if (!(field.name in previous)) return previous
          const next = { ...previous }
          delete next[field.name]
          return next
        })
      }
    }
  }, [invalidate])

  function updateValues(next: Values) {
    invalidate()
    latestValues.current = next
    if (controlledValues === undefined) setLocalValues(next)
    onValuesChange?.(next)
    setSubmitError(false)
  }

  function validateChanged(name: string, value: unknown) {
    const field = [...fields.current].find(entry => entry.name === name)
    if (!field || isDisabled(field)) return
    const token = {}
    fieldValidation.current.set(name, token)
    void validateField(field.rules(), value).then(error => {
      if (fieldValidation.current.get(name) !== token) return
      setErrors(previous => ({ ...previous, [name]: error }))
    })
  }

  function setValue(name: string, value: unknown) {
    if ((controlledValues !== undefined && !onValuesChange) || Object.is(fieldValue(latestValues.current, name), value)) return
    updateValues({ ...latestValues.current, [name]: value })
    if (touched.current.has(name)) validateChanged(name, value)
  }

  function blurField(name: string) {
    touched.current.add(name)
    validateChanged(name, fieldValue(latestValues.current, name))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (event.defaultPrevented) return
    event.preventDefault()
    if (running.current) return
    const form = event.currentTarget
    const submitted = latestValues.current
    const currentVersion = version.current
    const active = [...fields.current].filter(field => field.wrapper.isConnected && !isDisabled(field))
      .sort((first, second) => first.wrapper.compareDocumentPosition(second.wrapper) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1)
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const data = nativeValues(form, submitter)

    const operation = { submitting: false }
    running.current = operation
    setBusy(true)
    setSubmitError(false)
    fieldValidation.current.clear()
    try {
      const results = await Promise.all(active.map(field => validateField(field.rules(), fieldValue(submitted, field.name))))
      if (currentVersion !== version.current) return
      active.forEach(field => touched.current.add(field.name))
      setErrors(Object.fromEntries(active.map((field, index) => [field.name, results[index]])))
      const firstError = results.findIndex(Boolean)
      if (firstError >= 0) {
        setFocusError(active[firstError])
        return
      }

      const extras = Object.fromEntries(Object.entries(submitted).filter(([name]) => !knownNames.current.has(name)))
      const registered = Object.fromEntries(active.map(field => [field.name, fieldValue(submitted, field.name)]))
      operation.submitting = true
      await onSubmit({ ...extras, ...data, ...registered })
    } catch (error) {
      if (currentVersion === version.current) {
        setSubmitError(true)
        onSubmitError?.(error)
      }
    } finally {
      if (running.current === operation) {
        running.current = null
        setBusy(false)
      }
    }
  }

  function handleReset(event: FormEvent<HTMLFormElement>) {
    if (event.defaultPrevented) return
    const next = { ...initialValues }
    fieldValidation.current.clear()
    touched.current.clear()
    setErrors({})
    setFocusError(null)
    updateValues(next)
    onReset?.(next)
  }

  return (
    <FormContext.Provider value={{ values, errors, setValue, blurField, registerField }}>
      <form {...formProps} onSubmit={handleSubmit} onReset={handleReset} aria-busy={busy || formProps['aria-busy']}
        onChange={event => {
          // Native named controls may live outside a FormField but still participate in submission.
          if (running.current && !running.current.submitting) invalidate()
          onChange?.(event)
        }}
        style={{ display: 'flex', flexDirection: 'column', gap, ...style }}>
        {typeof children === 'function' ? children({ pending: busy }) : children}
        {submitError && <FieldError>Unable to submit the form. Try again.</FieldError>}
      </form>
    </FormContext.Provider>
  )
}

interface FieldControlProps {
  id: string
  name: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  'aria-required'?: true
}

export interface FormFieldProps {
  name: string
  id?: string
  label?: string
  description?: string
  rules?: FormRule
  children: (props: FieldControlProps & {
    value: unknown
    onChange: (value: unknown) => void
    onBlur: () => void
    error: string | null
  }) => ReactNode
}

export function FormField({ name, id, label, description, rules, children }: FormFieldProps) {
  const form = useContext(FormContext)
  if (!form) throw new Error('FormField must be used within a Form')
  const { id: controlId, labelId, hintId: descriptionId, errorId } = useFieldIds(id)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const liveRules = useRef(rules)
  const { values, errors, setValue, blurField, registerField } = form
  const error = errors[name] ?? null

  useBrowserLayoutEffect(() => { liveRules.current = rules }, [rules])
  useBrowserLayoutEffect(() => {
    const wrapper = wrapperRef.current
    if (wrapper) return registerField({ name, wrapper, rules: () => liveRules.current })
  }, [name, registerField])

  const binding: FieldControlProps = {
    id: controlId, name,
    'aria-labelledby': label ? labelId : undefined,
    'aria-describedby': mergeDescriptions(description ? descriptionId : undefined, error ? errorId : undefined),
    'aria-invalid': error ? true : undefined,
    'aria-required': rules?.required ? true : undefined
  }
  const child = children({
    ...binding, value: fieldValue(values, name), onChange: value => setValue(name, changedControlValue(value)), onBlur: () => blurField(name), error
  })
  const element = isValidElement<Record<string, unknown>>(child) && child.type !== Fragment ? child : null
  const elementId = typeof element?.props.id === 'string' ? element.props.id : controlId
  // Keep simple render props working when the caller only binds value and events.
  const content = element ? cloneElement(element, {
    ...binding,
    ...element.props,
    id: elementId,
    'aria-labelledby': mergeDescriptions(element.props['aria-labelledby'] as string | undefined, binding['aria-labelledby']),
    'aria-describedby': mergeDescriptions(element.props['aria-describedby'] as string | undefined, binding['aria-describedby']),
    'aria-invalid': error ? true : element.props['aria-invalid']
  }) : child

  return (
    <Field ref={wrapperRef} data-invalid={error ? true : undefined}>
      {label && <Label id={labelId} htmlFor={elementId} required={Boolean(rules?.required)} style={{ margin: 0 }}>{label}</Label>}
      <FieldContent>
        {content}
        {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </FieldContent>
    </Field>
  )
}

export interface FormActionsProps {
  children: ReactNode
  align?: 'left' | 'center' | 'right' | 'between'
}

export function FormActions({ children, align = 'right' }: FormActionsProps) {
  const justifyMap = { left: 'flex-start', center: 'center', right: 'flex-end', between: 'space-between' }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: justifyMap[align], gap: '0.75rem', paddingTop: '0.5rem' }}>
      {children}
    </div>
  )
}
