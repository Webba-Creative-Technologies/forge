'use client'

import { Edit16Regular } from '@fluentui/react-icons'
import { useEffect, useRef, useState } from 'react'
import { Button, Field, HStack, Input, Item, VStack } from 'wss3-forge'

export interface InlineEditProps {
  label: string
  value: string
  onSave: (value: string) => void | Promise<void>
}

export function InlineEdit({ label, value, onSave }: InlineEditProps) {
  const [draft, setDraft] = useState(value)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const pending = useRef(false)
  const edit = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (!editing && restoreFocus.current) {
      restoreFocus.current = false
      edit.current?.focus()
    }
  }, [editing])

  function finishEditing() {
    restoreFocus.current = true
    setEditing(false)
  }

  async function save() {
    const name = draft.trim()
    if (pending.current) return
    if (!name) {
      setError('Enter a value.')
      return
    }
    pending.current = true
    setSaving(true)
    setError(undefined)
    try {
      await onSave(name)
      finishEditing()
    } catch {
      setError('Your change could not be saved. Try again.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  if (!editing) return <Item size="sm" title={value} description={label} actions={
    <Button ref={edit} type="button" size="sm" variant="secondary" icon={<Edit16Regular />} aria-label={'Edit ' + label} onClick={() => {
      setDraft(value)
      setError(undefined)
      setEditing(true)
    }}>Edit</Button>
  } />

  return <form onSubmit={event => { event.preventDefault(); void save() }}
    onKeyDown={event => { if (event.key === 'Escape' && !saving) { event.stopPropagation(); finishEditing() } }}>
    <VStack gap="sm">
      <Field label={label} error={error}>
        <Input value={draft} onValueChange={next => { setDraft(next); setError(undefined) }} autoFocus disabled={saving} />
      </Field>
      <HStack gap="xs" justify="end" wrap>
        <Button type="button" variant="secondary" size="sm" disabled={saving} onClick={finishEditing}>Cancel</Button>
        <Button type="submit" size="sm" loading={saving} disabled={saving}>Save changes</Button>
      </HStack>
    </VStack>
  </form>
}
