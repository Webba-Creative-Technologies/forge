'use client'

import { Badge, Button, HStack } from 'wss3-forge'

export interface SelectionCounterProps {
  selected: number
  total?: number
  onClear?: () => void
  onSelectAll?: () => void
}

export function SelectionCounter({ selected, total, onClear, onSelectAll }: SelectionCounterProps) {
  return <HStack gap="sm" align="center" wrap role="group" aria-label="Selection controls">
    <span role="status"><Badge variant="secondary" size="sm">{total === undefined ? selected + ' selected' : selected + ' of ' + total + ' selected'}</Badge></span>
    {onSelectAll && <Button type="button" variant="secondary" size="sm" disabled={total !== undefined && selected >= total}
      onClick={onSelectAll}>Select all</Button>}
    {onClear && <Button type="button" variant="secondary" size="sm" disabled={selected === 0} onClick={onClear}>Clear selection</Button>}
  </HStack>
}
