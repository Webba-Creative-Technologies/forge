'use client'

import { Button, Checkbox, FieldDescription, FieldGroup, FieldLegend, FieldSet, HStack } from 'wss3-forge'

export interface CalendarFiltersProps {
  calendars: readonly { id: string; name: string; disabled?: boolean }[]
  selected: readonly string[]
  onSelectionChange: (value: string[]) => void
}

export function CalendarFilters({ calendars, selected, onSelectionChange }: CalendarFiltersProps) {
  const available = calendars.filter(calendar => !calendar.disabled)
  const selectedIds = new Set(selected)
  const allSelected = available.length > 0 && available.every(calendar => selectedIds.has(calendar.id))
  const locked = calendars.filter(calendar => calendar.disabled && selectedIds.has(calendar.id)).map(calendar => calendar.id)
  return <FieldSet>
    <FieldLegend>Calendars</FieldLegend>
    <FieldGroup>
      {calendars.length === 0 && <FieldDescription>No calendars available.</FieldDescription>}
      {calendars.map(calendar => <Checkbox key={calendar.id} label={calendar.name} checked={selectedIds.has(calendar.id)}
        disabled={calendar.disabled} onCheckedChange={checked => {
          const next = new Set(selectedIds)
          if (checked) next.add(calendar.id)
          else next.delete(calendar.id)
          onSelectionChange([...next])
        }} />)}
      {available.length > 0 && <HStack>
        <Button type="button" variant="secondary" size="sm" onClick={() =>
          onSelectionChange(allSelected ? locked : [...locked, ...available.map(calendar => calendar.id)])}>
          {allSelected ? 'Hide all' : 'Show all'}
        </Button>
      </HStack>}
    </FieldGroup>
  </FieldSet>
}
