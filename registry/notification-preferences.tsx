'use client'

import { useState } from 'react'
import { Button, FieldDescription, FieldGroup, FieldLegend, FieldSet, Form, HStack, Switch } from 'wss3-forge'

export interface NotificationPreferencesProps {
  preferences: readonly { id: string; label: string; description?: string; disabled?: boolean }[]
  value: Readonly<Record<string, boolean>>
  onValueChange: (value: Record<string, boolean>) => void
  onSave: (value: Readonly<Record<string, boolean>>) => void | Promise<void>
}

export function NotificationPreferences({ preferences, value, onValueChange, onSave }: NotificationPreferencesProps) {
  const [saved, setSaved] = useState(false)
  return <Form onSubmit={async () => {
    setSaved(false)
    await onSave(value)
    setSaved(true)
  }}>
    {({ pending }) => <>
      <FieldSet disabled={pending}>
        <FieldLegend>Notifications</FieldLegend>
        <FieldGroup>
          {preferences.map(preference => <Switch key={preference.id} label={preference.label}
            hint={preference.description} checked={value[preference.id] ?? false}
            disabled={preference.disabled} onCheckedChange={checked => {
              setSaved(false)
              onValueChange({ ...value, [preference.id]: checked })
            }} />)}
        </FieldGroup>
      </FieldSet>
      <HStack justify="end"><Button type="submit" loading={pending}>Save preferences</Button></HStack>
      {saved && <FieldDescription role="status">Preferences saved.</FieldDescription>}
    </>}
  </Form>
}
