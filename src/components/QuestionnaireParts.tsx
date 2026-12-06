import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useRef, useState,
  type ComponentPropsWithRef, type ComponentPropsWithoutRef, type HTMLAttributes, type KeyboardEvent,
} from 'react'
import { useForgePart, type ForgePartProps } from '../hooks/useForgePart'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { Button, type ButtonAppearanceProps } from './Button'
import '../styles/questionnaire.css'

export type QuestionnaireItemStatus = 'answered' | 'unanswered' | 'skipped'
export type QuestionnaireShortcutMode = 'letters' | 'numbers'
export type QuestionnaireInputType = 'text' | 'search' | 'email' | 'tel' | 'url' | 'password' | 'number' | 'date' | 'month' | 'time' | 'week' | 'datetime-local'
export interface QuestionnaireChoiceDefinition { value: string; disabled?: boolean }
export interface QuestionnaireItemDefinition {
  name: string
  choices?: readonly QuestionnaireChoiceDefinition[]
  required?: boolean
  disabled?: boolean
}
export interface QuestionnaireRootProps extends Omit<ComponentPropsWithRef<'form'>, 'value' | 'defaultValue'> {
  items?: readonly QuestionnaireItemDefinition[]
  item?: string
  defaultItem?: string
  onItemChange?: (name: string) => void
  shortcuts?: QuestionnaireShortcutMode
}

type Progress = { current: number; total: number; first: boolean; last: boolean }
type Navigation = { disabled: boolean; visible: boolean; status: QuestionnaireItemStatus | null; shortcut: 'Enter' | null }
type Entry = QuestionnaireItemDefinition & {
  answered: string[]
  choices: QuestionnaireChoiceDefinition[]
  hasText: boolean
  description: string
  error: string
}
type FormState = {
  progress: Progress
  current?: QuestionnaireItemDefinition
  status: QuestionnaireItemStatus | null
  entry: (name: string) => Entry | undefined
  definition: (name: string) => QuestionnaireItemDefinition | undefined
  statusOf: (name: string) => QuestionnaireItemStatus
  attempted: string | null
  shortcuts?: QuestionnaireShortcutMode
  navigate: (direction: 'previous' | 'next' | 'skip') => void
}
const Survey = createContext<FormState | null>(null)
function useSurvey() {
  const survey = useContext(Survey)
  if (!survey) throw new Error('Questionnaire parts must be inside Questionnaire.')
  return survey
}

type FieldState = {
  name: string
  required: boolean
  invalid: boolean
  disabled: boolean
  multiple: boolean
  entry?: Entry
  choices?: readonly QuestionnaireChoiceDefinition[]
  status: QuestionnaireItemStatus
  shortcuts?: QuestionnaireShortcutMode
}
const Field = createContext<FieldState | null>(null)
function useField() {
  const field = useContext(Field)
  if (!field) throw new Error('Answer parts must be inside QuestionnaireItem.')
  return field
}

function fields(form: HTMLFormElement | null) {
  return Array.from(form?.querySelectorAll<HTMLFieldSetElement>('fieldset[data-question-name]') ?? [])
}
function controls(field: HTMLFieldSetElement) {
  return Array.from(field.querySelectorAll<HTMLInputElement>('input[data-question-answer]:enabled'))
}
function isChoice(control: HTMLInputElement) { return control.type === 'checkbox' || control.type === 'radio' }
function hasAnswer(control: HTMLInputElement) { return isChoice(control) ? control.checked : Boolean(control.value.trim()) }

function inspect(field: HTMLFieldSetElement): Entry {
  const inputs = controls(field)
  return {
    name: field.dataset.questionName!, disabled: field.disabled, required: field.hasAttribute('data-required'),
    answered: inputs.filter(hasAnswer).map(input => input.id),
    choices: inputs.filter(isChoice).map(input => ({ value: input.value })),
    hasText: inputs.some(input => !isChoice(input)),
    description: field.querySelector('[data-slot="questionnaire-description"]')?.id ?? '',
    error: field.querySelector('[data-slot="questionnaire-error"]')?.id ?? '',
  }
}
function keyFor(index: number, mode?: QuestionnaireShortcutMode) {
  if (index < 0) return null
  if (mode === 'letters' && index < 26) return String.fromCharCode(65 + index)
  if (mode === 'numbers' && index < 9) return String(index + 1)
  return null
}
function clearInput(input: HTMLInputElement) {
  if (isChoice(input)) input.checked = false
  else { input.value = ''; input.removeAttribute('name') }
}

export const QuestionnaireRoot = forwardRef<HTMLFormElement, QuestionnaireRootProps>(function QuestionnaireRoot({
  items, defaultItem, item, onItemChange, shortcuts, children, onKeyDown, onChange, onSubmit, onReset, noValidate, ...dom
}, ref) {
  const { element, attach } = useForwardedElement(ref)
  const [inventory, setInventory] = useState<Entry[]>([])
  const lastSnapshot = useRef('')
  const [selected, setSelected] = useState(defaultItem)
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set())
  const [attempted, setAttempted] = useState<string | null>(null)
  const pendingFocus = useRef<'item' | 'answer' | null>(null)
  const refresh = useCallback(() => {
    const next = fields(element.current).map(inspect)
    const snapshot = JSON.stringify(next)
    if (snapshot !== lastSnapshot.current) {
      lastSnapshot.current = snapshot
      setInventory(next)
    }
  }, [element])
  useBrowserLayoutEffect(refresh)
  useBrowserLayoutEffect(() => {
    if (!element.current) return
    const observer = new MutationObserver(refresh)
    observer.observe(element.current, { childList: true, subtree: true, attributes: true,
      attributeFilter: ['checked', 'disabled', 'value', 'id', 'data-required', 'data-question-name'] })
    return () => observer.disconnect()
  }, [element, refresh])

  const enabled = (items ?? inventory).filter(step => !step.disabled && !inventory.find(entry => entry.name === step.name)?.disabled)
  const index = Math.max(0, enabled.findIndex(step => step.name === (item ?? selected)))
  const current = enabled[index]
  const progress = { current: current ? index + 1 : 0, total: enabled.length, first: index === 0, last: index === enabled.length - 1 }
  const fieldFor = (name?: string) => fields(element.current).find(field => field.dataset.questionName === name)
  const statusOf = (name: string): QuestionnaireItemStatus => skipped.has(name) ? 'skipped'
    : inventory.find(step => step.name === name)?.answered.length ? 'answered' : 'unanswered'

  function visit(name?: string, focus: 'item' | 'answer' = 'item') {
    if (!name || name === current?.name) return
    pendingFocus.current = focus
    if (item === undefined) setSelected(name)
    onItemChange?.(name)
  }
  useBrowserLayoutEffect(() => {
    if (pendingFocus.current) {
      const field = fields(element.current).find(step => !step.hidden)
      if (field) (pendingFocus.current === 'answer' ? controls(field)[0] ?? field : field).focus()
      pendingFocus.current = null
    }
  }, [current?.name, element])

  function valid(name: string) {
    const field = fieldFor(name)
    if (!field || field.disabled || (skipped.has(name) && !field.hasAttribute('data-required'))) return true
    const answers = controls(field).filter(hasAnswer)
    const invalid = noValidate === false && answers.find(input => !input.validity.valid)
    if (answers.length && !invalid && !field.hasAttribute('data-external-error')) return true
    setAttempted(name)
    visit(name, 'answer')
    if (invalid && !field.hidden) invalid.reportValidity()
    else if (!field.hidden) controls(field)[0]?.focus()
    return false
  }

  function navigate(action: 'previous' | 'next' | 'skip') {
    if (!current) return
    if (action === 'previous') { visit(enabled[index - 1]?.name); return }
    if (action === 'skip') {
      const field = fieldFor(current.name)
      if (!field || field.hasAttribute('data-required')) return
      for (const control of controls(field)) clearInput(control)
      setSkipped(previous => new Set(previous).add(current.name))
      setAttempted(null)
      refresh()
    } else if (!valid(current.name)) return
    if (progress.last) {
      if (action === 'skip') queueMicrotask(() => element.current?.requestSubmit())
      else element.current?.requestSubmit()
    } else visit(enabled[index + 1]?.name)
  }

  function keyboard(event: KeyboardEvent<HTMLFormElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || !current) return
    const field = fieldFor(current.name)
    if (!field) return
    const target = event.target
    const inputs = controls(field)
    const input = target instanceof HTMLInputElement && inputs.includes(target) ? target : undefined
    const modified = event.metaKey || event.ctrlKey
    if (event.key === 'Enter' && ((modified && !event.shiftKey) || input)) {
      event.preventDefault()
      if (!event.repeat && (modified || (input && hasAnswer(input)))) navigate('next')
      return
    }
    if (modified) return
    const emptyText = input && ['text', 'search', 'email', 'tel', 'url', 'password'].includes(input.type) && !input.value
    if ((target === field || (input && isChoice(input)) || emptyText) &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') && inputs.length) {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const start = input ? inputs.indexOf(input) : delta > 0 ? -1 : 0
      const next = inputs[(start + inputs.length + delta) % inputs.length]
      next.focus()
      if (next.type === 'radio' && !next.checked) next.click()
      return
    }
    if (input && !isChoice(input) || target instanceof HTMLElement && (target.isContentEditable || target.matches('textarea,select'))) return
    if (input?.type !== 'radio' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault()
      if (!event.repeat && (event.key === 'ArrowLeft' || statusOf(current.name) !== 'unanswered')) navigate(event.key === 'ArrowLeft' ? 'previous' : 'next')
      return
    }
    const choice = inputs.find(control => control.dataset.shortcut === event.key.toUpperCase())
    if (choice && !event.repeat) { event.preventDefault(); choice.focus(); choice.click() }
  }

  return <Survey.Provider value={{ progress, current, status: current ? statusOf(current.name) : null,
    statusOf, navigate, attempted, shortcuts, entry: name => inventory.find(step => step.name === name),
    definition: name => items?.find(step => step.name === name) }}>
    <form {...dom} ref={attach} data-slot="questionnaire" noValidate onKeyDown={keyboard}
      data-current={progress.current} data-total={progress.total} data-first={progress.first ? '' : undefined} data-last={progress.last ? '' : undefined}
      onChange={event => {
        onChange?.(event)
        const input = event.target
        if (!(input instanceof HTMLInputElement) || !input.hasAttribute('data-question-answer')) return
        const field = input.closest<HTMLFieldSetElement>('fieldset[data-question-name]')
        if (!field) return
        if (!field.hasAttribute('data-multiple') && hasAnswer(input)) {
          for (const other of controls(field)) if (other !== input) clearInput(other)
        }
        const name = field.dataset.questionName!
        setSkipped(previous => {
          if (!previous.has(name)) return previous
          const next = new Set(previous); next.delete(name); return next
        })
        if (hasAnswer(input)) setAttempted(null)
        refresh()
      }}
      onReset={event => {
        onReset?.(event)
        if (event.defaultPrevented) return
        setSkipped(new Set())
        setAttempted(null)
        visit(enabled.find(step => step.name === defaultItem)?.name ?? enabled[0]?.name)
        queueMicrotask(refresh)
      }}
      onSubmit={event => {
        if (enabled.some(step => !valid(step.name))) { event.preventDefault(); return }
        onSubmit?.(event)
      }}>{children}</form>
  </Survey.Provider>
})

type ItemProps = Omit<ComponentPropsWithoutRef<'fieldset'>, 'name' | 'value'> & {
  name: string; multiple?: boolean; required?: boolean; invalid?: boolean; onStatusChange?: (status: QuestionnaireItemStatus) => void
}
export const QuestionnaireItem = forwardRef<HTMLFieldSetElement, ItemProps>(function QuestionnaireItem({
  name, required: ownRequired, disabled: ownDisabled, multiple = false, invalid: externalError = false, onStatusChange, children, ...dom
}, ref) {
  const survey = useSurvey()
  const definition = survey.definition(name)
  const entry = survey.entry(name)
  const required = ownRequired ?? definition?.required ?? false
  const disabled = ownDisabled ?? definition?.disabled ?? false
  const active = name === survey.current?.name && !disabled
  const status = survey.statusOf(name)
  const invalid = !disabled && !(status === 'skipped' && !required) && (externalError || (survey.attempted === name && status !== 'answered'))
  const previous = useRef(status)
  useEffect(() => {
    if (previous.current === status) return
    previous.current = status
    onStatusChange?.(status)
  }, [status, onStatusChange])
  const describedBy = [dom['aria-describedby'], entry?.description, invalid && entry?.error].filter(Boolean).join(' ') || undefined
  return <Field.Provider value={{ name, required, disabled, multiple, invalid, entry, status, choices: definition?.choices ?? entry?.choices, shortcuts: survey.shortcuts }}>
    <fieldset {...dom} ref={ref} data-slot="questionnaire-item" data-question-name={name} data-status={status}
      data-required={required ? '' : undefined} data-disabled={disabled ? '' : undefined} data-multiple={multiple ? '' : undefined}
      data-active={active ? '' : undefined} data-invalid={invalid ? '' : undefined} data-external-error={externalError ? '' : undefined}
      hidden={!active} tabIndex={dom.tabIndex ?? -1} disabled={disabled} aria-invalid={invalid || undefined} aria-describedby={describedBy}>
      {children}
    </fieldset>
  </Field.Provider>
})

export const QuestionnaireProgress = forwardRef<HTMLDivElement, ForgePartProps<'div', Progress>>(function QuestionnaireProgress({ render, children, ...dom }, ref) {
  const { progress } = useSurvey()
  const label = progress.total ? 'Question ' + progress.current + ' of ' + progress.total : undefined
  return useForgePart('div', render, { role: 'progressbar', 'aria-label': 'Questionnaire progress', 'aria-live': 'polite',
    'aria-valuemin': progress.total ? 1 : undefined, 'aria-valuemax': progress.total || undefined, 'aria-valuenow': progress.current || undefined,
    'aria-valuetext': label, ...dom, 'data-slot': 'questionnaire-progress', 'data-current': progress.current, 'data-total': progress.total,
    'data-first': progress.first ? '' : undefined, 'data-last': progress.last ? '' : undefined, ref, children: children ?? label }, progress)
})
export const QuestionnaireTitle = forwardRef<HTMLLegendElement, ForgePartProps<'legend'>>(function QuestionnaireTitle({ render, ...dom }, ref) {
  return useForgePart('legend', render, { ...dom, ref, 'data-slot': 'questionnaire-title' })
})
export const QuestionnaireDescription = forwardRef<HTMLParagraphElement, ForgePartProps<'p'>>(function QuestionnaireDescription({ render, ...dom }, ref) {
  const id = useId()
  return useForgePart('p', render, { id, ...dom, ref, 'data-slot': 'questionnaire-description' })
})
export const QuestionnaireChoices = forwardRef<HTMLDivElement, ForgePartProps<'div', { shortcuts: QuestionnaireShortcutMode | null }>>(function QuestionnaireChoices({ render, ...dom }, ref) {
  const { shortcuts } = useField()
  return useForgePart('div', render, { ...dom, ref, 'data-slot': 'questionnaire-choices', 'data-shortcuts': shortcuts }, { shortcuts: shortcuts ?? null })
})

type ChoiceState = { checked: boolean; disabled: boolean; invalid: boolean; shortcut: string | null; type: 'checkbox' | 'radio' }
type ChoiceProps = Omit<ForgePartProps<'label', ChoiceState>, 'onChange'> & Pick<ComponentPropsWithoutRef<'input'>, 'checked' | 'defaultChecked' | 'disabled' | 'onChange'> & { value: string }
export const QuestionnaireChoice = forwardRef<HTMLLabelElement, ChoiceProps>(function QuestionnaireChoice({
  value, checked, defaultChecked, onChange, disabled: ownDisabled, render, children, ...dom
}, ref) {
  const field = useField()
  const id = useId()
  const disabled = Boolean(field.disabled || ownDisabled || field.choices?.find(choice => choice.value === value)?.disabled)
  const available = field.choices?.filter(choice => !choice.disabled) ?? []
  const shortcut = disabled ? null : keyFor(available.findIndex(choice => choice.value === value), field.shortcuts)
  const selected = checked ?? (field.entry ? field.entry.answered.includes(id) : !!defaultChecked)
  const state: ChoiceState = { checked: selected, disabled, invalid: field.invalid, shortcut, type: field.multiple ? 'checkbox' : 'radio' }
  return useForgePart('label', render, { ...dom, ref, 'data-slot': 'questionnaire-choice',
    'data-checked': selected ? '' : undefined, 'data-unchecked': selected ? undefined : '', 'data-disabled': disabled ? '' : undefined,
    'data-type': state.type, 'data-invalid': field.invalid ? '' : undefined, 'data-shortcut': shortcut ?? undefined,
    children: <>
      <input id={id} type={state.type} name={field.name} value={value} data-question-answer="" data-shortcut={shortcut ?? undefined}
        disabled={disabled} checked={checked} defaultChecked={checked === undefined ? defaultChecked : undefined} onChange={onChange}
        required={field.required && !field.multiple && !field.entry?.hasText}
        aria-invalid={field.invalid || undefined} aria-keyshortcuts={[shortcut, selected && 'Enter'].filter(Boolean).join(' ') || undefined} />
      <span>{children}</span>
      {shortcut && <span aria-hidden="true" data-slot="questionnaire-shortcut">{shortcut}</span>}
    </> }, state)
})
export const QuestionnaireChoiceDescription = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function QuestionnaireChoiceDescription(props, ref) {
  return <span {...props} ref={ref} data-slot="questionnaire-choice-description" />
})
type InputState = { disabled: boolean; filled: boolean; invalid: boolean }
type InputProps = Omit<ForgePartProps<'input', InputState>, 'name' | 'form' | 'type'> & { type?: QuestionnaireInputType }
export const QuestionnaireInput = forwardRef<HTMLInputElement, InputProps>(function QuestionnaireInput({ render, disabled: ownDisabled, type = 'text', ...dom }, ref) {
  const field = useField()
  const id = useId()
  const inputId = dom.id ?? id
  const filled = field.entry?.answered.includes(inputId) ?? Boolean(dom.value ?? dom.defaultValue)
  const disabled = Boolean(ownDisabled || field.disabled)
  return useForgePart('input', render, { ...dom, ref, id: inputId, type, disabled, name: filled ? field.name : undefined,
    'data-slot': 'questionnaire-input', 'data-question-answer': '', 'data-filled': filled ? '' : undefined, 'data-empty': filled ? undefined : '',
    'data-disabled': disabled ? '' : undefined, 'data-invalid': field.invalid ? '' : undefined,
    'aria-invalid': field.invalid || undefined, 'aria-keyshortcuts': filled ? 'Enter' : undefined }, { filled, disabled, invalid: field.invalid })
})
export const QuestionnaireError = forwardRef<HTMLParagraphElement, ForgePartProps<'p', { invalid: boolean }>>(function QuestionnaireError({ render, children, ...dom }, ref) {
  const id = useId()
  const { invalid, required } = useField()
  return useForgePart('p', render, { id, role: invalid ? 'alert' : undefined, ...dom, hidden: !invalid, ref,
    'data-slot': 'questionnaire-error', children: children ?? (required ? 'Choose an answer to continue.' : 'Choose an answer or skip this question.') }, { invalid })
})
export const QuestionnaireActions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function QuestionnaireActions(props, ref) {
  return <div {...props} data-slot="questionnaire-actions" ref={ref} />
})

type NavigationProps = ForgePartProps<'button', Navigation> & Pick<ButtonAppearanceProps, 'size' | 'variant'>
function navigationButton(action: 'previous' | 'next' | 'skip' | 'submit') {
  return forwardRef<HTMLButtonElement, NavigationProps>(function QuestionnaireNavigation({
    render, size = 'default', variant = action === 'submit' || action === 'next' ? 'primary' : 'secondary', children, onClick, ...dom
  }, ref) {
    const survey = useSurvey()
    const { total, first, last } = survey.progress
    const required = survey.current && (survey.entry(survey.current.name)?.required ?? survey.current.required)
    const visible = total > 0 && (action === 'previous' ? !first : action === 'next' ? !last : action === 'skip' ? !required : last)
    const disabled = Boolean(!visible || dom.disabled)
    const shortcut = visible && (action === 'next' || action === 'submit') ? 'Enter' : null
    return useForgePart('button', render ?? <Button size={size} variant={variant} />, {
      type: action === 'submit' ? 'submit' : 'button', ...dom, ref, 'data-slot': 'questionnaire-' + action,
      'data-visible': visible ? '' : undefined, 'data-hidden': visible ? undefined : '', 'data-status': survey.status ?? undefined,
      hidden: !visible, disabled, 'aria-keyshortcuts': shortcut ?? undefined,
      children: children ?? action[0].toUpperCase() + action.slice(1),
      onClick: event => { onClick?.(event); if (!event.defaultPrevented && action !== 'submit') survey.navigate(action) },
    }, { disabled, visible, status: survey.status, shortcut })
  })
}
export const QuestionnairePrevious = navigationButton('previous')
export const QuestionnaireSkip = navigationButton('skip')
export const QuestionnaireNext = navigationButton('next')
export const QuestionnaireSubmit = navigationButton('submit')
