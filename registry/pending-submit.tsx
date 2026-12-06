'use client'

import { useState, type ReactNode } from 'react'
import { Button, FieldDescription, FieldSet, Form, HStack } from 'wss3-forge'

export interface PendingSubmitProps {
  children: ReactNode
  onSubmit: (values: Record<string, unknown>) => void | Promise<void>
  submitLabel?: string
  pendingLabel?: string
  successMessage?: string
}

export function PendingSubmit({ children, onSubmit, submitLabel = 'Save', pendingLabel = 'Saving…',
  successMessage = 'Saved.' }: PendingSubmitProps) {
  const [saved, setSaved] = useState(false)

  return <>
    <Form onChange={() => setSaved(false)} onSubmit={async values => {
      setSaved(false)
      await onSubmit(values)
      setSaved(true)
    }}>
      {({ pending }) => <>
        <FieldSet disabled={pending}>{children}</FieldSet>
        <HStack justify="end">
          <Button type="submit" loading={pending}>{pending ? pendingLabel : submitLabel}</Button>
        </HStack>
      </>}
    </Form>
    <FieldDescription role="status">{saved ? successMessage : ''}</FieldDescription>
  </>
}
