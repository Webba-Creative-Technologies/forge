'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Button, FieldDescription, FieldError, VStack } from 'wss3-forge'

export interface ProviderSignInProps {
  providers: readonly { id: string; label: string; buttonLabel?: string; icon?: ReactNode; disabled?: boolean }[]
  onSignIn: (id: string) => void | Promise<void>
}

export function ProviderSignIn({ providers, onSignIn }: ProviderSignInProps) {
  const [pending, setPending] = useState<string>()
  const [outcome, setOutcome] = useState<{ success: boolean; text: string }>()
  const active = useRef(false)

  async function start(id: string, label: string) {
    if (active.current) return
    active.current = true
    setOutcome(undefined)
    setPending(id)
    try {
      await onSignIn(id)
      setOutcome({ success: true, text: 'Sign-in request sent to ' + label + '.' })
    } catch {
      setOutcome({ success: false, text: 'Could not start sign-in with ' + label + '.' })
    } finally {
      active.current = false
      setPending(undefined)
    }
  }
  return <VStack gap="sm">
    {providers.map(provider => <Button key={provider.id} type="button" variant="secondary" size="sm" fullWidth icon={provider.icon}
      loading={pending === provider.id} disabled={provider.disabled || pending !== undefined}
      onClick={() => void start(provider.id, provider.label)}>{provider.buttonLabel ?? 'Continue with ' + provider.label}</Button>)}
    {outcome && (outcome.success ? <FieldDescription role="status">{outcome.text}</FieldDescription> : <FieldError>{outcome.text}</FieldError>)}
  </VStack>
}
