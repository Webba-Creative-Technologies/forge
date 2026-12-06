'use client'

import { Button, HStack, Text, VStack } from 'wss3-forge'

export interface Suggestion {
  id: string
  label: string
  value: string
  disabled?: boolean
}

export interface ClickableSuggestionsProps {
  items: readonly Suggestion[]
  onSelect: (suggestion: Suggestion) => void
  label?: string
}

export function ClickableSuggestions({ items, onSelect, label = 'Suggested prompts' }: ClickableSuggestionsProps) {
  if (items.length === 0) return null
  return (
    <div role="group" aria-label={label}>
      <VStack gap="sm">
        <Text size="sm" weight="medium" color="secondary">{label}</Text>
        <HStack gap="xs" wrap>
          {items.map(item => (
            <Button key={item.id} type="button" size="sm" variant="secondary" disabled={item.disabled}
              onClick={() => onSelect(item)}>{item.label}</Button>
          ))}
        </HStack>
      </VStack>
    </div>
  )
}
