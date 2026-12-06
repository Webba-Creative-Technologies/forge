import { createContext, useContext, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Checkmark16Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import '../styles/stepper.css'

export interface StepItem {
  id: string
  title: string
  description?: string
  icon?: ReactNode
  optional?: boolean
  /** Exclude this step from selection and sequential navigation. */
  disabled?: boolean
  /** Override the completion inferred from its position before the current step. */
  completed?: boolean
}

interface StepperContextValue {
  currentStep: number
  totalSteps: number
  goToStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  isCompleted: (step: number) => boolean
  orientation: 'horizontal' | 'vertical'
  variant: 'default' | 'simple' | 'dots'
  hasPrevious: boolean
  hasNext: boolean
  readOnly: boolean
  steps: StepItem[]
}

const StepperContext = createContext<StepperContextValue | null>(null)

export function useStepper() {
  const context = useContext(StepperContext)
  if (!context) throw new Error('useStepper must be used within a Stepper')
  return context
}

interface StepperProps {
  steps: StepItem[]
  /** Zero-based controlled position. Pair with onStepChange for interactive navigation. */
  currentStep?: number
  /** Initial position when currentStep is omitted. */
  defaultStep?: number
  onStepChange?: (step: number) => void
  orientation?: 'horizontal' | 'vertical'
  variant?: 'default' | 'simple' | 'dots'
  allowClickNavigation?: boolean
  /** Allow returning to earlier steps; advance with Next after validating the current step. */
  linear?: boolean
  color?: string
  'aria-label'?: string
  children?: ReactNode
}

function focusStep(event: KeyboardEvent<HTMLOListElement>) {
  if (!(event.target instanceof HTMLButtonElement)) return
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  const current = buttons.indexOf(event.target)
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
  let target: number
  switch (event.key) {
    case 'Home': target = 0; break
    case 'End': target = buttons.length - 1; break
    case 'ArrowRight': target = current + (rtl ? -1 : 1); break
    case 'ArrowLeft': target = current + (rtl ? 1 : -1); break
    case 'ArrowDown': target = current + 1; break
    case 'ArrowUp': target = current - 1; break
    default: return
  }
  event.preventDefault()
  buttons[target]?.focus()
}

export function Stepper({
  steps, currentStep: controlledStep, defaultStep = 0, onStepChange,
  orientation = 'horizontal', variant = 'default', allowClickNavigation = true,
  linear = false, color = 'var(--brand-primary)', 'aria-label': label = 'Steps', children
}: StepperProps) {
  const [internalStep, setInternalStep] = useState(defaultStep)
  const enabled = steps.flatMap((step, index) => step.disabled ? [] : [index])
  const requested = controlledStep ?? internalStep
  const position = Number.isFinite(requested) ? Math.trunc(requested) : 0
  const currentStep = enabled.find(index => index >= position) ?? enabled[enabled.length - 1] ?? -1
  const enabledIndex = enabled.indexOf(currentStep)
  const previous = enabled[enabledIndex - 1]
  const next = enabled[enabledIndex + 1]
  const readOnly = controlledStep !== undefined && !onStepChange
  const interactive = allowClickNavigation && !readOnly

  function select(index: number | undefined) {
    if (readOnly || index === undefined || index === currentStep) return
    if (controlledStep === undefined) setInternalStep(index)
    onStepChange?.(index)
  }

  function goToStep(index: number) {
    if (!steps.length || !Number.isFinite(index)) return
    const target = Math.max(0, Math.min(steps.length - 1, Math.trunc(index)))
    if (!steps[target].disabled && (!linear || target <= currentStep)) select(target)
  }

  function isCompleted(index: number) {
    const step = steps[index]
    return !!step && !step.disabled && (step.completed ?? index < currentStep)
  }

  const context = {
    steps, currentStep, totalSteps: steps.length, orientation, variant, readOnly,
    goToStep, nextStep: () => select(next), prevStep: () => select(previous), isCompleted,
    hasPrevious: previous !== undefined, hasNext: next !== undefined,
  }

  return (
    <StepperContext.Provider value={context}>
      <div data-forge-stepper="" style={{ '--stepper-accent': color } as CSSProperties}>
        <div data-stepper-layout="" data-orientation={orientation} data-variant={variant}>
          <ol role="list" aria-label={label} data-stepper-list="" onKeyDown={focusStep}>
            {steps.map((step, index) => {
              const active = index === currentStep
              const complete = isCompleted(index)
              const state = active ? 'current' : complete ? 'complete' : 'upcoming'
              const name = `Step ${index + 1} of ${steps.length}, ${step.title}${step.optional ? ', optional' : ''}${complete ? ', completed' : ''}`
              const content = <>
                <span data-stepper-marker="" aria-hidden="true">
                  {variant !== 'dots' && (complete && !active ? <Checkmark16Regular /> : step.icon ?? index + 1)}
                </span>
                {variant === 'default' && <span data-stepper-copy="" aria-hidden="true">
                  <span data-stepper-title="">{step.title}</span>
                  {step.optional && <span data-stepper-optional="">Optional</span>}
                  {step.description && <span data-stepper-description="">{step.description}</span>}
                </span>}
              </>
              const attributes = {
                'data-stepper-trigger': '',
                'aria-label': name,
                'aria-description': step.description,
                'aria-disabled': step.disabled || undefined,
                'aria-current': active ? 'step' as const : undefined,
                title: variant !== 'default' ? step.title : undefined,
              }
              return (
                <li key={step.id} data-stepper-item="" data-state={state} data-disabled={step.disabled || undefined}>
                  {interactive
                    ? <button {...attributes} type="button" disabled={step.disabled || (linear && index > currentStep)} onClick={() => goToStep(index)}>{content}</button>
                    : <span {...attributes} role="img">{content}</span>}
                </li>
              )
            })}
          </ol>
          {children != null && <div data-stepper-body="">{children}</div>}
        </div>
      </div>
    </StepperContext.Provider>
  )
}

interface StepContentProps {
  step: number
  children: ReactNode
  /** Keep local state alive while this step is hidden. */
  keepMounted?: boolean
}

export function StepContent({ step, children, keepMounted = false }: StepContentProps) {
  const { currentStep, steps } = useStepper()
  if (!steps[step] || (step !== currentStep && !keepMounted)) return null
  return <div role="region" aria-label={steps[step].title} hidden={step !== currentStep}>{children}</div>
}

interface StepActionsProps {
  showPrev?: boolean
  showNext?: boolean
  showFinish?: boolean
  prevLabel?: string
  nextLabel?: string
  finishLabel?: string
  onFinish?: () => void
  /** Block the forward action, including Finish on the last available step. */
  isNextDisabled?: boolean
}

export function StepActions({
  showPrev = true, showNext = true, showFinish = true,
  prevLabel = 'Previous', nextLabel = 'Next', finishLabel = 'Finish', onFinish, isNextDisabled = false
}: StepActionsProps) {
  const { currentStep, totalSteps, nextStep, prevStep, hasPrevious, hasNext, readOnly } = useStepper()
  if (currentStep < 0) return null
  return (
    <div data-stepper-actions="">
      <span role="status" data-stepper-position="">Step {currentStep + 1} of {totalSteps}</span>
      <div data-stepper-buttons="">
        {showPrev && <Button type="button" size="sm" variant="secondary" disabled={!hasPrevious || readOnly} onClick={prevStep}>{prevLabel}</Button>}
        {hasNext
          ? showNext && <Button type="button" size="sm" variant="primary" disabled={isNextDisabled || readOnly} onClick={nextStep}>{nextLabel}</Button>
          : showFinish && <Button type="button" size="sm" variant="primary" disabled={isNextDisabled || !onFinish} onClick={onFinish}>{finishLabel}</Button>}
      </div>
    </div>
  )
}
