'use client'

import { Button, VStack } from 'wss3-forge'
import type { ReactNode } from 'react'

export interface SettingsNavigationProps {
  sections: readonly { id: string; label: string; icon?: ReactNode; disabled?: boolean }[]
  value: string
  onChange: (sectionId: string) => void
}

export function SettingsNavigation({ sections, value, onChange }: SettingsNavigationProps) {
  return <VStack as="nav" aria-label="Settings" gap="xs">
    {sections.map(section => <Button key={section.id} type="button" size="sm" icon={section.icon}
      variant={section.id === value ? 'secondary' : 'ghost'} aria-current={section.id === value ? 'page' : undefined}
      disabled={section.disabled} fullWidth style={{ justifyContent: 'start' }} onClick={() => onChange(section.id)}>{section.label}</Button>)}
  </VStack>
}
