'use client'

import { useState } from 'react'
import { ArrowClockwise16Regular, ThumbDislike16Regular, ThumbLike16Regular } from '@fluentui/react-icons'
import { Button, CopyButton, FieldError, HStack, Toggle, Tooltip, VStack } from 'wss3-forge'

export type MessageFeedback = 'helpful' | 'unhelpful' | null

export interface MessageActionsProps {
  message: string
  onRetry?: () => Promise<void> | void
  retryLabel?: string
  feedback?: MessageFeedback
  onFeedbackChange?: (feedback: MessageFeedback) => void
}

export function MessageActions({
  message, retryLabel = 'Retry', onRetry, feedback = null, onFeedbackChange,
}: MessageActionsProps) {
  const [pending, setPending] = useState(false)
  const [retryError, setRetryError] = useState('')

  async function retry() {
    if (!onRetry || pending) return
    setPending(true)
    setRetryError('')
    try {
      await onRetry()
    } catch {
      setRetryError('The request could not be retried.')
    } finally {
      setPending(false)
    }
  }

  return (
    <VStack gap="xs">
      <HStack gap="xs" wrap role="group" aria-label="Message actions">
        <Tooltip content="Copy message">
          <CopyButton key={message} text={message} label="Copy message" successLabel="Message copied." variant="minimal" disabled={!message} />
        </Tooltip>
        {onRetry && <Tooltip content={retryLabel}>
          <Button type="button" size="icon-sm" variant="ghost" aria-label={retryLabel}
            icon={<ArrowClockwise16Regular />} loading={pending} onClick={retry} />
        </Tooltip>}
        {onFeedbackChange && <>
          <Toggle size="sm" variant="ghost" pressedVariant="secondary" icon={<ThumbLike16Regular />} pressed={feedback === 'helpful'}
            onPressedChange={next => onFeedbackChange(next ? 'helpful' : null)}>Helpful</Toggle>
          <Toggle size="sm" variant="ghost" pressedVariant="secondary" icon={<ThumbDislike16Regular />} pressed={feedback === 'unhelpful'}
            onPressedChange={next => onFeedbackChange(next ? 'unhelpful' : null)}>Unhelpful</Toggle>
        </>}
      </HStack>
      {retryError && <FieldError>{retryError}</FieldError>}
    </VStack>
  )
}
