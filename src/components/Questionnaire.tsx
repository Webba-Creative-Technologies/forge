import { QuestionnaireRoot, type QuestionnaireRootProps } from './QuestionnaireParts'
import { forwardRef, useEffect, useId, useRef, useState, type FormEvent, type Ref, type ReactNode } from 'react'
import { HStack, VStack } from '../hooks/useResponsive'
import { Button } from './Button'
import { Checkbox, Textarea } from './Input'
import { RadioGroup } from './Radio'
import { Heading, Text } from './Typography'

export interface QuestionnaireOption {
  value: string
  label: string
  description?: string
}

interface QuestionBase {
  id: string
  title: string
  description?: string
  required?: boolean
}

export type QuestionnaireQuestion = QuestionBase & (
  | { kind: 'single' | 'multiple'; options: readonly QuestionnaireOption[] }
  | { kind: 'text'; placeholder?: string }
)

export type QuestionnaireAnswers = Readonly<Record<string, string | readonly string[]>>

export interface QuestionnaireProps {
  questions: readonly QuestionnaireQuestion[]
  initialAnswers?: QuestionnaireAnswers
  onComplete: (answers: QuestionnaireAnswers) => void | Promise<void>
  onAnswersChange?: (answers: QuestionnaireAnswers) => void
  completion?: ReactNode
}

export const Questionnaire = forwardRef<HTMLFormElement, QuestionnaireProps | QuestionnaireRootProps>(function Questionnaire(props, ref) {
  if ('questions' in props) return <GuidedQuestionnaire {...props} formRef={ref} />
  return <QuestionnaireRoot {...props} ref={ref} />
})

function GuidedQuestionnaire({ formRef, questions, initialAnswers = {}, onComplete, onAnswersChange, completion }: QuestionnaireProps & { formRef: Ref<HTMLFormElement> }) {
  const id = useId()
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(initialAnswers)
  const [pending, setPending] = useState(false)
  const [complete, setComplete] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const shouldFocus = useRef(false)
  const index = Math.min(current, Math.max(questions.length - 1, 0))
  const question = questions[index]
  const answer = question ? answers[question.id] : undefined
  const textAnswer = typeof answer === 'string' ? answer : ''
  const choices = Array.isArray(answer) ? answer : []
  const final = index >= questions.length - 1

  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    document.getElementById(id)?.focus()
  }, [index, complete, id])

  function updateAnswer(value?: string | readonly string[]) {
    const next = value === undefined ? { ...answers } : { ...answers, [question.id]: value }
    if (value === undefined) delete next[question.id]
    setAnswers(next)
    onAnswersChange?.(next)
    setError('')
    return next
  }

  function moveTo(next: number) {
    setError('')
    shouldFocus.current = true
    setCurrent(next)
  }

  async function advance(next: QuestionnaireAnswers) {
    if (!final) {
      moveTo(index + 1)
      return
    }
    busy.current = true
    setPending(true)
    setError('')
    try {
      await onComplete(next)
      shouldFocus.current = true
      setComplete(true)
    } catch {
      setError('Unable to submit your answers. Try again.')
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current) return
    const answered = question.kind === 'multiple' ? choices.length !== 0 : textAnswer.trim() !== ''
    if (question.required !== false && !answered) {
      setError(question.kind === 'text' ? 'Enter an answer to continue.' : 'Choose an answer to continue.')
      return
    }
    void advance(answers)
  }

  if (!question) return null
  if (complete) return (
    <VStack gap="sm">
      <Heading level={2} size="lg" id={id} tabIndex={-1}>Answers submitted</Heading>
      {completion}
    </VStack>
  )

  return (
    <form ref={formRef} onSubmit={handleSubmit} aria-label="Questionnaire">
      <VStack gap="md" align="stretch">
        <Text size="sm" color="secondary">Question {index + 1} of {questions.length}</Text>
        <VStack gap="xs">
          <Heading level={2} size="lg" id={id} tabIndex={-1}>{question.title}</Heading>
          {question.description && <Text id={id + '-description'} color="secondary">{question.description}</Text>}
        </VStack>
        {question.kind === 'single' && (
          <RadioGroup
            name={id + '-' + question.id}
            aria-labelledby={id}
            aria-describedby={question.description ? id + '-description' : undefined}
            value={textAnswer}
            options={Array.from(question.options)}
            onValueChange={updateAnswer}
            disabled={pending}
          />
        )}
        {question.kind === 'multiple' && (
          <div role="group" aria-labelledby={id} aria-describedby={question.description ? id + '-description' : undefined}>
            <VStack gap="sm">
              {question.options.map(option => <Checkbox
                key={option.value}
                label={option.label}
                hint={option.description}
                checked={choices.includes(option.value)}
                disabled={pending}
                onCheckedChange={checked => updateAnswer(checked
                  ? [...choices, option.value]
                  : choices.filter(choice => choice !== option.value))}
              />)}
            </VStack>
          </div>
        )}
        {question.kind === 'text' && (
          <Textarea
            value={textAnswer}
            aria-labelledby={id}
            aria-describedby={question.description ? id + '-description' : undefined}
            placeholder={question.placeholder}
            onValueChange={updateAnswer}
            disabled={pending}
          />
        )}
        {error && <Text color="error" role="alert">{error}</Text>}
        <HStack gap="sm" justify="end" wrap>
          {index > 0 && <Button type="button" variant="secondary" onClick={() => moveTo(index - 1)} disabled={pending}>Back</Button>}
          {question.required === false && <Button type="button" variant="secondary" onClick={() => {
            if (!busy.current) void advance(updateAnswer())
          }} disabled={pending}>Skip</Button>}
          <Button type="submit" loading={pending}>{final ? 'Submit answers' : 'Continue'}</Button>
        </HStack>
      </VStack>
    </form>
  )
}
