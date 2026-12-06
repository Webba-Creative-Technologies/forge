'use client'

import { useEffect, useState } from 'react'
import { Share16Regular } from '@fluentui/react-icons'
import { Button, Card, CopyButton, Field, FieldDescription, FieldError, Heading, HStack, Input, VStack } from 'wss3-forge'

export interface ShareLinkProps {
  url: string
  title?: string
}

export function ShareLink({ url, title }: ShareLinkProps) {
  const [canShare, setCanShare] = useState(false)
  const [outcome, setOutcome] = useState<{ url: string; shared: boolean }>()
  const [sharing, setSharing] = useState(false)
  useEffect(() => setCanShare(typeof navigator.share === 'function'), [])
  const result = outcome?.url === url ? outcome.shared : undefined

  async function share() {
    setOutcome(undefined)
    setSharing(true)
    try {
      await navigator.share({ title, url })
      setOutcome({ url, shared: true })
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'AbortError') {
        setOutcome({ url, shared: false })
      }
    } finally {
      setSharing(false)
    }
  }

  return (
    <Card variant="outlined" padding="md">
      <VStack gap="md">
        <Heading level={3} size="md">{title ? `Share ${title}` : 'Share a link'}</Heading>
        <Field label="Link to share"><Input readOnly value={url} /></Field>
        <HStack gap="sm" justify="end" wrap>
          <CopyButton key={url} text={url} variant="button" buttonVariant={canShare ? 'secondary' : 'primary'}
            label="Copy link" disabled={!url} onCopy={() => setOutcome(undefined)}
            successLabel="Link copied" errorLabel="Could not copy the link" />
          {canShare && <Button type="button" icon={<Share16Regular aria-hidden="true" />} disabled={!url || sharing} onClick={share}>Share link</Button>}
        </HStack>
        {result === false && <FieldError>Sharing failed. Copy the link instead.</FieldError>}
        {result === true && <FieldDescription role="status">Shared.</FieldDescription>}
      </VStack>
    </Card>
  )
}
