import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUp16Filled, Attach16Regular, Send16Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from './InputGroup'

export interface ChatComposerProps {
  value: string
  onValueChange: (value: string) => void
  onSend: (content: string) => void
  onAttach?: () => void
  hasAttachments?: boolean
  loading?: boolean
  placeholder?: string
  sendLabel?: string
  layout?: 'inline' | 'stacked'
  actions?: ReactNode
}

export function ChatComposer({ value, onValueChange, onSend, onAttach, hasAttachments = false, loading = false,
  placeholder = 'Write a message…', sendLabel = 'Send message', layout = 'inline', actions }: ChatComposerProps) {
  const input = useRef<HTMLTextAreaElement>(null)
  const stacked = layout === 'stacked'
  const text = value.trim()
  const canSend = !loading && (text.length > 0 || hasAttachments)
  useEffect(() => {
    const field = input.current
    if (!field) return
    field.style.height = 'auto'
    field.style.height = Math.min(120, field.scrollHeight) + 'px'
  }, [value, layout])

  function submit() {
    if (!canSend) return
    onSend(text)
    onValueChange('')
    input.current?.focus({ preventScroll: true })
  }

  const tools = <>{onAttach && <Button type="button" size="icon-sm" variant="ghost" aria-label="Attach a file" onClick={onAttach}><Attach16Regular /></Button>}{actions}</>
  const send = <Button type="button" variant={stacked ? 'primary' : 'ghost'} size="icon-sm" aria-label={sendLabel}
    disabled={!canSend} loading={loading} onClick={submit} data-chat-composer-send="">
    {stacked ? <ArrowUp16Filled /> : <Send16Regular />}
  </Button>

  return <InputGroup data-chat-composer-layout={layout} style={{ backgroundColor: 'var(--field-surface, var(--bg-tertiary))' }}>
    {!stacked && (onAttach || actions) && <InputGroupAddon align="inline-start">{tools}</InputGroupAddon>}
    <InputGroupTextarea ref={input} rows={stacked ? 2 : 1} aria-label="Message" value={value} placeholder={placeholder}
      onChange={event => onValueChange(event.target.value)} onKeyDown={event => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
        event.preventDefault()
        submit()
      }} style={{ minHeight: stacked ? 64 : 36, maxHeight: 120, resize: 'none', lineHeight: '1.25rem',
        ...(stacked ? { flex: 'none', padding: '.75rem .875rem' } : { paddingBlock: '.5rem' }) }} />
    {stacked ? <InputGroupAddon align="block-end" style={{ alignItems: 'flex-end', padding: '0 .625rem .625rem', gap: '.5rem' }}>
      {(onAttach || actions) && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '.375rem', minWidth: 0 }}>{tools}</div>}
      {send}
    </InputGroupAddon> : <InputGroupAddon align="inline-end">{send}</InputGroupAddon>}
  </InputGroup>
}
