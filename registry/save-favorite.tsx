'use client'

import { useState } from 'react'
import { Star16Filled, Star16Regular } from '@fluentui/react-icons'
import { FieldDescription, FieldError, Toggle, VStack } from 'wss3-forge'

export interface SaveFavoriteProps {
  saved: boolean
  onSavedChange: (saved: boolean) => Promise<void> | void
  label?: string
}

export function SaveFavorite({ saved, onSavedChange, label = 'Save to favorites' }: SaveFavoriteProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  async function save(next: boolean) {
    if (pending) return
    setPending(true)
    setError('')
    setStatus('')
    try {
      await onSavedChange(next)
      setStatus(next ? 'Added to favorites.' : 'Removed from favorites.')
    } catch {
      setError('Favorites could not be updated. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <VStack gap="xs" align="start">
      <Toggle variant="secondary" pressedVariant="secondary" icon={saved ? <Star16Filled aria-hidden="true" /> : <Star16Regular aria-hidden="true" />}
        pressed={saved} loading={pending} onPressedChange={save}>{label}</Toggle>
      {error && <FieldError>{error}</FieldError>}
      <FieldDescription role="status">{status}</FieldDescription>
    </VStack>
  )
}
