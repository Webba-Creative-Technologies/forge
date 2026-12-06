'use client'

import { useRef, useState } from 'react'
import { AlertDialog, FieldError } from 'wss3-forge'

export interface UnsavedChangesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDiscard: () => void | Promise<void>
  title?: string
  description?: string
}

export function UnsavedChangesDialog({ open, onOpenChange, onDiscard, title = 'Discard unsaved changes?',
  description = 'Changes you made here will be lost.' }: UnsavedChangesDialogProps) {
  const active = useRef(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function discard() {
    if (active.current) return
    active.current = true
    setPending(true)
    setFailed(false)
    try {
      await onDiscard()
      onOpenChange(false)
    } catch {
      setFailed(true)
    } finally {
      active.current = false
      setPending(false)
    }
  }

  return <AlertDialog open={open} onOpenChange={next => {
    if (active.current) return
    setFailed(false)
    onOpenChange(next)
  }} onConfirm={() => void discard()} title={title} description={description} variant="danger"
    confirmText="Discard changes" cancelText="Keep editing" loading={pending}>
    {failed && <FieldError>Could not discard changes.</FieldError>}
  </AlertDialog>
}
