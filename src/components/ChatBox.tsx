import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Attach16Regular, Chat24Regular, Checkmark16Regular, CheckmarkCircle16Regular, Dismiss20Regular } from '@fluentui/react-icons'
import { Attachment, AttachmentContent, AttachmentMedia, AttachmentTitle } from './Attachment'
import { CardSurfaceContext } from './cardSurface'
import { Link } from './Typography'
import { Avatar, type AvatarProps } from './Avatar'
import { Bubble, BubbleContent } from './Bubble'
import { Button } from './Button'
import { ChatComposer } from './ChatComposer'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from './Message'
import { MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from './MessageScroller'
import { Z_INDEX } from '../constants'

export interface ChatMessage {
  id: string
  content: string
  sender: 'user' | 'assistant' | 'system'
  timestamp: Date
  status?: 'sending' | 'sent' | 'delivered' | 'read'
  avatar?: string
  avatarColor?: AvatarProps['color']
  name?: string
  attachments?: { name: string; url: string; type: string }[]
}

function sameAuthor(previous: ChatMessage | undefined, current: ChatMessage) {
  if (!previous || previous.sender !== current.sender || previous.name !== current.name || previous.avatar !== current.avatar) return false
  const elapsed = current.timestamp.getTime() - previous.timestamp.getTime()
  return elapsed >= 0 && elapsed < 60000
}

function ChatRow({ message, grouped, avatars }: { message: ChatMessage; grouped: boolean; avatars: boolean }) {
  if (message.sender === 'system') {
    return <div style={{ textAlign: 'center', fontSize: '.75rem', color: 'var(--text-secondary)', overflowWrap: 'anywhere' }}>{message.content}</div>
  }
  const hasTime = Number.isFinite(message.timestamp.getTime())
  const outgoing = message.sender === 'user'
  const align = outgoing ? 'end' : 'start'
  return <Message align={align}>
    {avatars && <MessageAvatar>{!grouped && <Avatar size="sm" src={message.avatar} color={message.avatarColor} name={message.name ?? (outgoing ? 'You' : 'Assistant')} />}</MessageAvatar>}
    <MessageContent style={{ gap: '.25rem' }}>
      {message.name && !grouped && <MessageHeader>{message.name}</MessageHeader>}
      {message.content && <Bubble variant={outgoing ? 'default' : 'muted'} align={align}>
        <BubbleContent style={{ whiteSpace: 'pre-wrap' }}>{message.content}</BubbleContent>
      </Bubble>}
      {message.attachments?.map((file, index) => <Attachment key={file.url + index} size="sm">
        <AttachmentMedia aria-hidden="true"><Attach16Regular /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle><Link href={file.url} target="_blank" rel="noopener noreferrer" title={file.name}>
          {file.name}
        </Link></AttachmentTitle></AttachmentContent>
      </Attachment>)}
      {(hasTime || (outgoing && message.status)) && <MessageFooter>
        {hasTime && <time dateTime={message.timestamp.toISOString()}>{message.timestamp.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</time>}
        {outgoing && message.status && <span role="img" aria-label={message.status} title={message.status}
          style={{ display: 'inline-flex', color: message.status === 'read' ? 'var(--success-text)' : undefined }}>
          {message.status === 'sending' ? '…' : message.status === 'sent' ? <Checkmark16Regular /> : <CheckmarkCircle16Regular />}
        </span>}
      </MessageFooter>}
    </MessageContent>
  </Message>
}

interface ChatBoxProps {
  messages: ChatMessage[]
  onSend: (content: string) => void
  onAttach?: () => void
  title?: string
  subtitle?: string
  avatar?: ReactNode
  placeholder?: string
  loading?: boolean
  typing?: boolean
  typingName?: string
  height?: number | string
  headerActions?: ReactNode
}

function ConversationPanel({ messages, onSend, onAttach, title, subtitle, avatar, placeholder, loading,
  typing = false, typingName, height = 600, headerActions, avatars = true, draft, setDraft }:
  ChatBoxProps & { avatars?: boolean; draft: string; setDraft: (value: string) => void }) {
  return <div data-forge-part="chat-box" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, width: '100%', maxWidth: '100%',
    height, boxSizing: 'border-box', overflow: 'hidden', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
    {(title || subtitle || avatar || headerActions) && <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem', padding: '.625rem .875rem', borderBottom: '1px solid var(--border-color)' }}>
      {avatar}
      <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        {title && <div style={{ fontSize: '.9375rem', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</div>}
        {subtitle && <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>{subtitle}</div>}
      </div>
      {headerActions}
    </div>}
    <CardSurfaceContext.Provider value="secondary"><MessageScrollerProvider autoScroll>
      <MessageScrollerViewport>
        <MessageScrollerContent aria-label="Conversation" style={{ padding: '.875rem', gap: '.375rem' }}>
          {messages.map((message, index) => {
            const grouped = sameAuthor(messages[index - 1], message)
            return <MessageScrollerItem key={message.id} messageId={message.id} style={{ marginBlockStart: index && !grouped ? '.5rem' : 0 }}>
              <ChatRow message={message} grouped={grouped} avatars={avatars} />
            </MessageScrollerItem>
          })}
          {typing && <div role="status" style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>{typingName ? typingName + ' is typing…' : 'Typing…'}</div>}
        </MessageScrollerContent>
      </MessageScrollerViewport>
    </MessageScrollerProvider></CardSurfaceContext.Provider>
    <div style={{ padding: '.625rem .75rem', flexShrink: 0 }}>
      <ChatComposer value={draft} onValueChange={setDraft} onSend={onSend} onAttach={onAttach} loading={loading} placeholder={placeholder} />
    </div>
  </div>
}

export function ChatBox(props: ChatBoxProps) {
  const [draft, setDraft] = useState('')
  return <ConversationPanel {...props} draft={draft} setDraft={setDraft} />
}

interface MiniChatProps {
  messages: ChatMessage[]
  onSend: (content: string) => void
  title?: string
  avatar?: ReactNode
  open?: boolean
  onToggle?: () => void
  loading?: boolean
  typing?: boolean
  /** Anchor the launcher to the viewport or lay it out inside its parent. */
  placement?: 'viewport' | 'inline'
}

export function MiniChat({ messages, onSend, title = 'Chat', avatar, open: controlled, onToggle, loading = false, typing = false, placement = 'viewport' }: MiniChatProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const open = controlled ?? internalOpen
  const panelId = useId()
  const launcher = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const focusOnOpen = useRef(false)
  const inline = placement === 'inline'
  useEffect(() => {
    if (open && focusOnOpen.current) panel.current?.querySelector('textarea')?.focus({ preventScroll: true })
    focusOnOpen.current = false
  }, [open])
  function toggle() {
    if (controlled === undefined) setInternalOpen(!open)
    onToggle?.()
  }
  return <div data-forge-part="mini-chat" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.5rem',
    minWidth: 0, width: inline ? '100%' : undefined, maxWidth: inline ? '100%' : 'calc(100vw - 2rem)',
    position: inline ? 'relative' : 'fixed', insetInlineEnd: inline ? undefined : '1rem',
    bottom: inline ? undefined : 'max(1rem, env(safe-area-inset-bottom))', zIndex: inline ? undefined : Z_INDEX.floating }}
    onKeyDown={event => {
      if (event.key === 'Escape' && open && !event.defaultPrevented) {
        event.preventDefault()
        event.stopPropagation()
        toggle()
        launcher.current?.focus({ preventScroll: true })
      }
    }}>
    {open && <div id={panelId} ref={panel} role="region" aria-label={title} style={{ width: '22.5rem', maxWidth: '100%' }}>
      <ConversationPanel messages={messages} onSend={onSend} title={title} avatar={avatar} loading={loading} typing={typing} avatars={false}
        height={inline ? 'min(23rem, 65dvh)' : 'min(32.5rem, calc(100dvh - 6.5rem))'} draft={draft} setDraft={setDraft} />
    </div>}
    <Button ref={launcher} type="button" size="icon-lg" aria-label={(open ? 'Close ' : 'Open ') + title} aria-controls={open ? panelId : undefined}
      aria-expanded={open} onClick={event => {
        focusOnOpen.current = !open && event.detail === 0
        toggle()
      }}>{open ? <Dismiss20Regular /> : <Chat24Regular />}</Button>
  </div>
}
