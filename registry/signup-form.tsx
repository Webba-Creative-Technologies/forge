'use client'

import { useState } from 'react'
import { Button, Card, Field, FieldSet, Form, Heading, Input, Link, PasswordInput, Text, VStack } from 'wss3-forge'

export interface SignupDetails {
  name: string
  email: string
  password: string
}

export interface SignupFormProps {
  onSubmit: (details: SignupDetails) => void | Promise<void>
  minPasswordLength?: number
  onSignIn?: () => void
}

export function SignupForm({ onSubmit, minPasswordLength = 8, onSignIn }: SignupFormProps) {
  const [complete, setComplete] = useState(false)
  async function submit(values: Record<string, unknown>) {
    setComplete(false)
    await onSubmit({
      name: String(values.name ?? '').trim(),
      email: String(values.email ?? '').trim(),
      password: String(values.password ?? ''),
    })
    setComplete(true)
  }

  return <Card variant="outlined" padding="md">
    <VStack gap="md">
      <Heading level={3}>Create an account</Heading>
      <Form onSubmit={submit} onChange={() => setComplete(false)}>
        {({ pending }) => <FieldSet disabled={pending}>
          <VStack gap="md">
            <Field label="Full name"><Input required name="name" autoComplete="name" /></Field>
            <Field label="Email"><Input required name="email" type="email" autoComplete="email" /></Field>
            <Field label="Password" description={'Use at least ' + minPasswordLength + ' characters.'}>
              <PasswordInput required name="password" minLength={minPasswordLength} autoComplete="new-password" />
            </Field>
            <Button type="submit" fullWidth loading={pending}>Create account</Button>
          </VStack>
        </FieldSet>}
      </Form>
      {complete && <div role="status"><Text size="sm">Account created.</Text></div>}
      {onSignIn && <Text size="sm" color="secondary" align="center">Already have an account?{' '}
        <Link type="button" variant="underline" size="sm" onClick={onSignIn}>Sign in</Link>
      </Text>}
    </VStack>
  </Card>
}
