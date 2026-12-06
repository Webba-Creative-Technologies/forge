'use client'

import { Checkmark16Regular } from '@fluentui/react-icons'
import { Button, DatePicker, HStack, VStack, type DateRange } from 'wss3-forge'

export interface DateRangeShortcut {
  id: string
  label: string
  range: DateRange
}

export interface DateRangePresetsProps {
  value: DateRange
  onValueChange: (value: DateRange) => void
  presets: readonly DateRangeShortcut[]
  label?: string
  locale?: string
}

function sameDate(first: Date | null, second: Date | null) {
  if (!first || !second) return first === second
  return first.toDateString() === second.toDateString()
}

export function DateRangePresets({ value, onValueChange, presets, label = 'Date range', locale }: DateRangePresetsProps) {
  return <VStack gap="sm">
    <DatePicker mode="range" label={label} value={value} onChange={onValueChange} locale={locale} />
    <HStack gap="xs" wrap role="group" aria-label="Date range presets">
      {presets.map(preset => {
        const active = sameDate(value.start, preset.range.start) && sameDate(value.end, preset.range.end)
        return <Button key={preset.id} type="button" size="sm" variant="secondary"
          rightIcon={<Checkmark16Regular aria-hidden="true" style={{ visibility: active ? 'visible' : 'hidden' }} />}
          aria-pressed={active} onClick={() => onValueChange({ ...preset.range })}>{preset.label}</Button>
      })}
    </HStack>
  </VStack>
}
