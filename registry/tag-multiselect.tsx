'use client'

import { MultiCombobox, VStack, FieldDescription, type ComboboxOption } from 'wss3-forge'

export interface TagMultiselectProps {
  label: string
  options: ComboboxOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  maximum?: number
}

export function TagMultiselect({ label, options, value, onValueChange, maximum }: TagMultiselectProps) {
  return <VStack gap="xs">
    <MultiCombobox label={label} options={options} value={value} onValueChange={onValueChange}
      maxSelections={maximum} placeholder="Find options" />
    <FieldDescription role="status">{value.length} selected{maximum ? ' of ' + maximum : ''}</FieldDescription>
  </VStack>
}
