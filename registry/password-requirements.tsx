'use client'

import { useId } from 'react'
import { Badge, Field, HStack, PasswordInput, Text, VStack } from 'wss3-forge'

export interface PasswordRule {
  label: string
  validate: (value: string) => boolean
}

export interface PasswordRequirementsProps {
  value: string
  onValueChange: (value: string) => void
  rules?: readonly PasswordRule[]
  label?: string
}

const rulesDefault: readonly PasswordRule[] = [
  { label: 'At least 8 characters', validate: value => value.length >= 8 },
  { label: 'At least one number', validate: value => /[0-9]/.test(value) },
]

export function PasswordRequirements({ value, onValueChange, label = 'Password', rules = rulesDefault }: PasswordRequirementsProps) {
  const listId = useId()
  return <VStack gap="xs">
    <Field label={label}><PasswordInput value={value} onValueChange={onValueChange} autoComplete="new-password"
      showToggle aria-describedby={rules.length ? listId : undefined} /></Field>
    {rules.length > 0 && <VStack as="ul" id={listId} role="list" aria-label="Password requirements" gap="xs"
      style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {rules.map(rule => {
        const passed = rule.validate(value)
        return <HStack as="li" key={rule.label} align="center" gap="xs">
          <Text size="sm" color="secondary">{rule.label}</Text>
          <Badge size="sm" variant={passed ? 'success' : 'secondary'}>{passed ? 'Met' : 'Required'}</Badge>
        </HStack>
      })}
    </VStack>}
  </VStack>
}
