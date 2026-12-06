'use client'

import { Delete16Regular } from '@fluentui/react-icons'
import { useRef, useState } from 'react'
import { Button, AlertDialog, FieldError } from 'wss3-forge'

export interface DeleteConfirmationProps {
  name: string
  onDelete: () => void | Promise<void>
  description?: string
  disabled?: boolean
}

export function DeleteConfirmation({ name, onDelete, description, disabled }: DeleteConfirmationProps) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const pending = useRef(false)

  async function confirm() {
    if (pending.current) return
    pending.current = true
    setSaving(true)
    setError(undefined)
    try {
      await onDelete()
      setOpen(false)
    } catch {
      setError('The item could not be deleted. Try again.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  return <>
    <Button type="button" variant="secondary" size="sm" icon={<Delete16Regular />} disabled={disabled}
      onClick={() => { setError(undefined); setOpen(true) }}>Delete item</Button>
    <AlertDialog open={open} onOpenChange={next => { if (!pending.current) setOpen(next) }}
      title={'Delete ' + name + '?'} description={description ?? 'This action is permanent.'}
      variant="danger" confirmText="Delete" loading={saving} onConfirm={() => void confirm()}>
      {error && <FieldError>{error}</FieldError>}
    </AlertDialog>
  </>
}
