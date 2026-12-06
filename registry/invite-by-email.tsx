'use client'

import { useState, type FormEvent } from 'react'
import { PersonAdd16Regular } from '@fluentui/react-icons'
import { Button, Card, Field, FieldDescription, FieldError, Grid, Heading, HStack, Input, Select, Text, VStack } from 'wss3-forge'

export interface Invitation {
  email: string
  role: 'viewer' | 'editor'
}

export interface InviteByEmailProps {
  onInvite: (invitation: Invitation) => Promise<void> | void
  actionLabel?: string
  successLabel?: string
}

export function InviteByEmail({ onInvite, actionLabel = 'Send invitation', successLabel = 'Invitation sent.' }: InviteByEmailProps) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const email = String(fields.get('email') ?? '').trim()
    const role = fields.get('role') === 'editor' ? 'editor' : 'viewer'
    setPending(true)
    setMessage('')
    setFailed(false)
    try {
      await onInvite({ email, role })
      form.reset()
      setMessage(successLabel)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The invitation could not be completed.')
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <Card variant="outlined" padding="md">
      <form onSubmit={invite}>
        <VStack gap="md">
          <VStack gap="xs">
            <Heading level={3} size="md">Invite someone</Heading>
            <Text size="sm" color="secondary">Choose what the recipient can do with the workspace.</Text>
          </VStack>
          <Grid columns={{ xs: 1, sm: 'minmax(0, 2fr) minmax(0, 1fr)' }} gap="sm">
            <Field label="Email address" required><Input type="email" name="email" autoComplete="email" disabled={pending} /></Field>
            <Field label="Access level">
              <Select name="role" defaultValue="viewer" disabled={pending}
                options={[{ value: 'viewer', label: 'Viewer' }, { value: 'editor', label: 'Editor' }]} />
            </Field>
          </Grid>
          {failed && <FieldError>{message}</FieldError>}
          <FieldDescription role="status">{failed ? '' : message}</FieldDescription>
          <HStack justify="end">
            <Button type="submit" icon={<PersonAdd16Regular aria-hidden="true" />} loading={pending}>{actionLabel}</Button>
          </HStack>
        </VStack>
      </form>
    </Card>
  )
}
