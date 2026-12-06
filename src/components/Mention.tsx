import { forwardRef, useId, useMemo, useRef, useState, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { Z_INDEX } from '../constants'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'
import { useBrowserLayoutEffect, useOverlayPosition } from '../hooks/useOverlayPosition'
import { useModalPortal } from '../hooks/useModalLayer'
import { Avatar } from './Avatar'
import { Field, FieldDescription, FieldError, FieldLabel } from './Field'
import { TextareaControl } from './TextareaControl'
import '../styles/mention.css'

export interface MentionUser { id: string; name: string; avatar?: string; email?: string }
export interface MentionData { id: string; name: string; trigger: string; startIndex: number; endIndex: number }

export interface MentionInputProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'defaultValue' | 'value' | 'children'> {
  value?: string
  defaultValue?: string
  onChange?: (value: string, mentions: MentionData[]) => void
  users: MentionUser[]
  trigger?: string | string[]
  placement?: 'top' | 'bottom'
  label?: string
  hint?: string
  error?: string
}

const wordEnd = /[\p{L}\p{M}\p{N}_]$/u
const wordStart = /^[\p{L}\p{M}\p{N}_]/u
const tokenTail = /^[\p{L}\p{M}\p{N}_'’-]*/u
const defaultTrigger = '@'

function matchAt(text: string, index: number, triggers: string[]) {
  const prefix = triggers.find(candidate => text.startsWith(candidate, index))
  return prefix && !wordEnd.test(text.slice(0, index)) ? prefix : undefined
}

function editingToken(text: string, caret: number, triggers: string[]) {
  let latest: { start: number; trigger: string } | undefined
  for (let index = text.lastIndexOf('\n', caret - 1) + 1; index < caret; index++) {
    const trigger = matchAt(text, index, triggers)
    if (!trigger || index + trigger.length > caret) continue
    latest = { start: index, trigger }
    index += trigger.length - 1
  }
  if (!latest) return
  const query = text.slice(latest.start + latest.trigger.length, caret)
  if (/[^\p{L}\p{M}\p{N}_\p{Zs}.'’-]/u.test(query) || /\s$/u.test(query)) return
  return { ...latest, end: caret + text.slice(caret).match(tokenTail)![0].length, query }
}

type MentionSnapshot = { text: string; mentions: MentionData[] }

function extractMentions(text: string, triggers: string[], users: MentionUser[], previous: MentionSnapshot, selection?: MentionData) {
  // Preserve the selected identity when an edit shifts an unchanged mention (names need not be unique).
  let prefix = 0
  let suffix = 0
  while (prefix < Math.min(previous.text.length, text.length) && previous.text[prefix] === text[prefix]) prefix++
  while (suffix < Math.min(previous.text.length, text.length) - prefix &&
    previous.text[previous.text.length - suffix - 1] === text[text.length - suffix - 1]) suffix++
  const known = new Map<number, string>()
  for (const mention of previous.mentions) {
    if (mention.endIndex <= prefix) known.set(mention.startIndex, mention.id)
    else if (mention.startIndex >= previous.text.length - suffix) known.set(mention.startIndex + text.length - previous.text.length, mention.id)
  }
  if (selection) known.set(selection.startIndex, selection.id)
  const mentions: MentionData[] = []
  for (let index = 0; index < text.length; index++) {
    const trigger = matchAt(text, index, triggers)
    if (!trigger) continue
    const start = index + trigger.length
    const matches = (user: MentionUser) => text.slice(start, start + user.name.length).toLowerCase() === user.name.toLowerCase() &&
      !wordStart.test(text.slice(start + user.name.length))
    const preferred = known.get(index)
    const user = (preferred && users.find(person => person.id === preferred && matches(person))) || users.find(matches)
    if (!user) continue
    const endIndex = start + user.name.length
    mentions.push({ id: user.id, name: user.name, trigger, startIndex: index, endIndex })
    index = endIndex - 1
  }
  return mentions
}

export const MentionInput = forwardRef<HTMLTextAreaElement, MentionInputProps>(function MentionInput({
  value, defaultValue = '', onChange, users, trigger = defaultTrigger, placement = 'bottom', placeholder,
  label, hint, error, disabled, readOnly, maxLength, rows = 3, className, style, id, ...native
}, ref) {
  const { element, attach } = useForwardedElement(ref)
  const ids = useFieldIds(id)
  const listId = useId()
  const list = useRef<HTMLDivElement>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const text = value ?? uncontrolled
  const snapshot = useRef<MentionSnapshot>({ text: '', mentions: [] })
  const pending = useRef<{ text: string; caret: number } | null>(null)
  const [caret, setCaret] = useState(-1)
  const [composing, setComposing] = useState(false)
  const [selected, setSelected] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const firstTrigger = Array.isArray(trigger) ? trigger.find(Boolean) : trigger
  const triggers = useMemo(() => (Array.isArray(trigger) ? [...trigger] : [trigger]).filter(Boolean).sort((a, b) => b.length - a.length), [trigger])
  const people = useMemo(() => users.filter(user => user.name.trim()).sort((a, b) => b.name.length - a.name.length), [users])
  const token = caret >= 0 && !disabled && !readOnly && !composing && !dismissed ? editingToken(text, caret, triggers) : undefined
  const query = token?.query.toLowerCase()
  const results = query === undefined ? [] : users.filter(user => user.name.trim() &&
    (user.name.toLowerCase().includes(query) || user.email?.toLowerCase().includes(query)))
  const open = results.length > 0
  const tokenEnd = token && open
    ? Math.max(token.end, extractMentions(text, triggers, people, snapshot.current)
      .find(mention => mention.startIndex === token.start)?.endIndex ?? 0)
    : 0
  function fits(user: MentionUser) {
    return token && (maxLength === undefined || text.length - tokenEnd + token.start + token.trigger.length + user.name.length <= maxLength)
  }
  const active = Math.min(selected, results.length - 1)
  const position = useOverlayPosition(open, element, list, placement, 'start', 4)
  const host = element.current?.closest<HTMLElement>('dialog, [data-slot="dialog-content"], div[data-forge-reduce-motion]') ?? element.current?.ownerDocument.body
  useModalPortal(open && !host?.closest('[role="dialog"], [role="alertdialog"]'), list, () => setDismissed(true))

  useNativeReset(element, control => {
    const resetValue = value ?? defaultValue
    setUncontrolled(resetValue)
    control.value = resetValue
    snapshot.current = { text: '', mentions: [] }
    setDismissed(true)
  })
  useBrowserLayoutEffect(() => {
    const edit = pending.current
    if (!edit || !element.current) return
    pending.current = null
    if (edit.text === text) element.current.setSelectionRange(edit.caret, edit.caret)
  }, [text, dismissed, element])
  useBrowserLayoutEffect(() => {
    const panel = list.current
    const option = panel?.children[active] as HTMLElement | undefined
    if (!open || !option || !panel) return
    if (option.offsetTop < panel.scrollTop) panel.scrollTop = option.offsetTop
    else if (option.offsetTop + option.offsetHeight > panel.scrollTop + panel.clientHeight)
      panel.scrollTop = option.offsetTop + option.offsetHeight - panel.clientHeight
  }, [active, open])

  function publish(next: string, chosen?: MentionData) {
    const mentions = extractMentions(next, triggers, people, snapshot.current, chosen)
    snapshot.current = { text: next, mentions }
    if (value === undefined) setUncontrolled(next)
    onChange?.(next, mentions)
  }
  function insert(user: MentionUser) {
    if (!token || !element.current || disabled || readOnly || !fits(user)) return
    const after = text.slice(tokenEnd)
    const mentionText = token.trigger + user.name
    const endIndex = token.start + mentionText.length
    const replacement = text.slice(0, token.start) + mentionText
    const space = !after && (maxLength === undefined || replacement.length < maxLength) ? ' ' : ''
    const next = replacement + space + after
    const nextCaret = endIndex + (space.length || Number(after.startsWith(' ')))
    pending.current = { text: next, caret: nextCaret }
    setDismissed(true)
    setCaret(nextCaret)
    publish(next, { id: user.id, name: user.name, trigger: token.trigger, startIndex: token.start, endIndex })
  }
  function observeCaret(control: HTMLTextAreaElement) {
    const next = control.selectionStart === control.selectionEnd ? control.selectionStart : -1
    if (next !== caret) {
      setCaret(next)
      setSelected(0)
      setDismissed(false)
    }
  }

  return <Field className={className} style={style} data-invalid={error ? true : undefined}>
    {label && <FieldLabel htmlFor={ids.id}>{label}</FieldLabel>}
    <TextareaControl {...native} id={ids.id} ref={attach} rows={rows} value={text} readOnly={readOnly} disabled={disabled} data-mention-input=""
      placeholder={placeholder ?? (firstTrigger ? `Type ${firstTrigger} to mention someone...` : undefined)} maxLength={maxLength}
      aria-autocomplete="list" aria-haspopup="listbox" aria-controls={open ? listId : undefined}
      aria-activedescendant={open ? `${listId}-${active}` : undefined}
      aria-invalid={error ? true : native['aria-invalid']}
      aria-describedby={mergeDescriptions(native['aria-describedby'], hint ? ids.hintId : undefined, error ? ids.errorId : undefined,
        maxLength !== undefined ? `${ids.id}-count` : undefined)}
      onChange={event => {
        setCaret(event.currentTarget.selectionStart)
        setSelected(0)
        setDismissed(false)
        publish(event.currentTarget.value)
      }}
      onSelect={event => { if (element.current?.ownerDocument.activeElement === element.current) observeCaret(event.currentTarget); native.onSelect?.(event) }}
      onFocus={event => { observeCaret(event.currentTarget); setDismissed(false); native.onFocus?.(event) }}
      onBlur={event => { setCaret(-1); setDismissed(true); native.onBlur?.(event) }}
      onCompositionStart={event => { setComposing(true); native.onCompositionStart?.(event) }}
      onCompositionEnd={event => { setComposing(false); native.onCompositionEnd?.(event) }}
      onKeyDown={event => {
        native.onKeyDown?.(event)
        if (!open || event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          setSelected((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
        } else if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault()
          insert(results[active])
        } else if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          setDismissed(true)
        }
      }} />
    {hint && <FieldDescription id={ids.hintId}>{hint}</FieldDescription>}
    {error && <FieldError id={ids.errorId}>{error}</FieldError>}
    {maxLength !== undefined && <FieldDescription id={`${ids.id}-count`} data-mention-count="">{text.length} / {maxLength}</FieldDescription>}
    {open && host && createPortal(<div role="listbox" aria-label="Mention suggestions" ref={list} id={listId}
      data-mention-list="" dir={position.direction} style={{ top: position.top, left: position.left,
        visibility: position.ready ? undefined : 'hidden', zIndex: `var(--forge-modal-portal-z, ${Z_INDEX.dropdown})` }}>
      {results.map((user, index) => <div key={user.id} id={`${listId}-${index}`} role="option" aria-selected={index === active} aria-disabled={!fits(user) || undefined}
        data-mention-option="" onMouseEnter={() => setSelected(index)} onMouseDown={event => event.preventDefault()} onClick={() => insert(user)}>
        <Avatar aria-hidden="true" size="sm" name={user.name} src={user.avatar} />
        <span><strong>{user.name}</strong>{user.email && <small>{user.email}</small>}</span>
      </div>)}
    </div>, host)}
  </Field>
})

export interface MentionDisplayProps {
  text: string
  mentions: MentionData[]
  onMentionClick?: (mention: MentionData) => void
  className?: string
  style?: React.CSSProperties
}

export function MentionDisplay({ text, mentions, onMentionClick, className, style }: MentionDisplayProps) {
  const parts: React.ReactNode[] = []
  let previousEnd = 0
  for (const mention of [...mentions].sort((a, b) => a.startIndex - b.startIndex)) {
    const { startIndex, endIndex } = mention
    if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex) || startIndex < previousEnd || endIndex > text.length ||
      endIndex <= startIndex || text.slice(startIndex, endIndex).toLowerCase() !== (mention.trigger + mention.name).toLowerCase()) continue
    parts.push(text.slice(previousEnd, startIndex))
    const content = text.slice(startIndex, endIndex)
    parts.push(onMentionClick
      ? <button type="button" key={startIndex} data-mention-token="" onClick={() => onMentionClick(mention)}>{content}</button>
      : <span key={startIndex} data-mention-token="">{content}</span>)
    previousEnd = endIndex
  }
  parts.push(text.slice(previousEnd))
  return <span className={className} style={style}>{parts}</span>
}
