'use client'

import { useRef, useState } from 'react'
import { Alert, AlertAction, AlertDescription, AlertTitle, Button, FieldDescription, VStack } from 'wss3-forge'

export interface RetryErrorProps {
  title: string
  message: string
  retryLabel?: string
  onRetry: () => void | Promise<void>
}

export function RetryError({ title, message, retryLabel = 'Try again', onRetry }: RetryErrorProps) {
  const inFlight = useRef(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function retry() {
    if (inFlight.current) return
    inFlight.current = true
    setPending(true)
    setFailed(false)
    try {
      await onRetry()
    } catch {
      setFailed(true)
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return <VStack gap="sm">
    <Alert variant="error" appearance="neutral" actionPosition="below-text">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <Button type="button" variant="secondary" size="sm" loading={pending} onClick={() => void retry()}>{retryLabel}</Button>
      </AlertAction>
    </Alert>
    <FieldDescription role="status">{pending ? 'Retrying…' : failed ? 'The retry failed.' : ''}</FieldDescription>
  </VStack>
}
