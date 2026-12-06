'use client'

import { useState } from 'react'
import { Button, Card, Field, FieldSet, Form, Heading, Input, Link, PasswordInput, Text, VStack } from 'wss3-forge'

export interface LoginCredentials {
  email: string
  password?: string
}

export interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => void | Promise<void>
  mode?: 'password' | 'email'
  onForgotPassword?: () => void
  onSignUp?: () => void
}

export function LoginForm({ onSubmit, mode = 'password', onForgotPassword, onSignUp }: LoginFormProps) {
  const [complete, setComplete] = useState(false)
  async function submit(values: Record<string, unknown>) {
    setComplete(false)
    const email = String(values.email ?? '').trim()
    await onSubmit(mode === 'email' ? { email } : { email, password: String(values.password ?? '') })
    setComplete(true)
  }

  return <Card variant="outlined" padding="md">
    <VStack gap="md">
      <Heading level={3}>Sign in</Heading>
      <Form onSubmit={submit} onChange={() => setComplete(false)}>
        {({ pending }) => <FieldSet disabled={pending}>
          <VStack gap="md">
            <Field label="Email"><Input required name="email" type="email" autoComplete="email" /></Field>
            {mode === 'password' && <Field label="Password"><PasswordInput required name="password" autoComplete="current-password" /></Field>}
            <Button type="submit" fullWidth loading={pending}>{mode === 'email' ? 'Send sign-in link' : 'Sign in'}</Button>
          </VStack>
        </FieldSet>}
      </Form>
      {complete && <div role="status"><Text size="sm">{mode === 'email' ? 'Check your inbox for a sign-in link.' : 'Signed in.'}</Text></div>}
      {mode === 'password' && onForgotPassword &&
        <Text size="sm"><Link type="button" variant="underline" size="sm" onClick={onForgotPassword}>Forgot password?</Link></Text>}
      {onSignUp && <Text size="sm" color="secondary" align="center">No account?{' '}
        <Link type="button" variant="underline" size="sm" onClick={onSignUp}>Sign up</Link>
      </Text>}
    </VStack>
  </Card>
}
