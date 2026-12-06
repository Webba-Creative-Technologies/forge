'use client'

import { Rename16Regular } from '@fluentui/react-icons'
import { useId, useRef, useState } from 'react'
import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, Field, Input } from 'wss3-forge'

export interface RenameDialogProps {
  name: string
  onRename: (name: string) => void | Promise<void>
  label?: string
}

export function RenameDialog({ name, onRename, label = 'Rename item' }: RenameDialogProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(name)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)
  const formId = useId()
  const pending = useRef(false)
  const input = useRef<HTMLInputElement>(null)

  async function save() {
    const value = draft.trim()
    if (pending.current) return
    if (!value) {
      setError('Enter a name.')
      return
    }
    if (value === name) {
      setOpen(false)
      return
    }
    pending.current = true
    setSaving(true)
    setError(undefined)
    try {
      await onRename(value)
      setOpen(false)
    } catch {
      setError('The name could not be saved. Try again.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  return <>
    <Button type="button" variant="secondary" icon={<Rename16Regular aria-hidden="true" />}
      onClick={() => { setDraft(name); setError(undefined); setOpen(true) }}>{label}</Button>
    <Dialog open={open} onOpenChange={next => { if (!pending.current) setOpen(next) }} initialFocusRef={input}>
      <DialogContent showCloseButton={false} dismissOnBackdrop={!saving} style={{ maxWidth: 380 }}>
        <DialogHeader><DialogTitle>{label}</DialogTitle></DialogHeader>
        <DialogBody>
          <form id={formId} onSubmit={event => { event.preventDefault(); void save() }}>
            <Field label="Name" error={error}><Input ref={input} value={draft} onValueChange={value => {
              setDraft(value)
              setError(undefined)
            }} disabled={saving} /></Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose disabled={saving}>Cancel</DialogClose>
          <Button type="submit" form={formId} loading={saving} disabled={saving}>Save name</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>
}
