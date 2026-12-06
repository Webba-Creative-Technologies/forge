'use client'

import { useState } from 'react'
import { Button, Field, FieldDescription, FieldSet, Form, Heading, HStack, Input, VStack } from 'wss3-forge'

export interface EmailOptInProps {
  onSubscribe: (email: string) => void | Promise<void>
  title?: string
  description?: string
}

export function EmailOptIn({ onSubscribe, title = 'Email updates', description }: EmailOptInProps) {
  const [subscribed, setSubscribed] = useState(false)
  return <VStack gap="sm">
    <Heading level={3} size="md">{title}</Heading>
    {description && <FieldDescription>{description}</FieldDescription>}
    <Form onChange={() => setSubscribed(false)} onSubmit={async values => {
      setSubscribed(false)
      await onSubscribe(String(values.email ?? '').trim())
      setSubscribed(true)
    }}>
      {({ pending }) => <FieldSet disabled={pending}>
        <HStack align="end" gap="sm" wrap>
          <div style={{ flex: '1 1 11rem', minWidth: 0 }}>
            <Field label="Email"><Input required type="email" name="email" autoComplete="email" /></Field>
          </div>
          <Button type="submit" loading={pending}>{pending ? 'Subscribing…' : 'Subscribe'}</Button>
        </HStack>
      </FieldSet>}
    </Form>
    {subscribed && <FieldDescription role="status">Subscribed.</FieldDescription>}
  </VStack>
}
