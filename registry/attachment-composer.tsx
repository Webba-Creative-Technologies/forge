'use client'

import { useId, useState, type FormEvent } from 'react'
import { Send16Regular } from '@fluentui/react-icons'
import { FieldDescription, FieldError, FieldLabel, FileUpload, InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea, VStack } from 'wss3-forge'

export interface ComposedMessage {
  text: string
  files: File[]
}

export interface AttachmentComposerProps {
  onSend: (message: ComposedMessage) => Promise<void> | void
  accept?: string
  maxFiles?: number
  maxSize?: number
  actionLabel?: string
  successLabel?: string
}

export function AttachmentComposer({
  onSend, accept, maxFiles, maxSize, actionLabel = 'Send message', successLabel = 'Message sent.',
}: AttachmentComposerProps) {
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const messageId = useId()

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = text.trim()
    if (pending || (!value && files.length === 0)) return
    const form = event.currentTarget
    setPending(true)
    setError('')
    setStatus('')
    try {
      await onSend({ text: value, files: [...files] })
      setText('')
      setFiles([])
      form.reset()
      setStatus(successLabel)
    } catch {
      setError('The message could not be sent. Your text and attachments are still here.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={send}>
      <VStack gap="sm" align="stretch">
        <FieldLabel htmlFor={messageId}>Message</FieldLabel>
        <InputGroup>
          <InputGroupTextarea id={messageId} value={text} onChange={event => setText(event.target.value)}
            rows={3} disabled={pending} placeholder="Write a message" />
          <InputGroupAddon align="block-end" aria-label="Message actions" style={{ alignItems: 'start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 7rem', minInlineSize: 0 }}>
              <FileUpload name="attachments" label="Attach files" variant="button" multiple disabled={pending}
                accept={accept} maxFiles={maxFiles} maxSize={maxSize} onFilesChange={setFiles} />
            </div>
            <InputGroupButton type="submit" size="sm" variant="primary" icon={<Send16Regular />} loading={pending}
              style={{ marginInlineStart: 'auto' }}
              disabled={!text.trim() && files.length === 0}>{actionLabel}</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {error && <FieldError>{error}</FieldError>}
        <FieldDescription role="status">{status}</FieldDescription>
      </VStack>
    </form>
  )
}
