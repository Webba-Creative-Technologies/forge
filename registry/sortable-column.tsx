'use client'

import { Button, DropdownMenu } from 'wss3-forge'
import { ArrowDown16Regular, ArrowSort16Regular, ArrowUp16Regular } from '@fluentui/react-icons'

export type ColumnSortDirection = 'ascending' | 'descending' | 'none'

export interface SortableColumnProps {
  label: string
  value: ColumnSortDirection
  onSortChange: (direction: ColumnSortDirection) => void
}

export function SortableColumn({ label, value, onSortChange }: SortableColumnProps) {
  const SortIcon = value === 'ascending' ? ArrowUp16Regular : value === 'descending' ? ArrowDown16Regular : ArrowSort16Regular
  return <DropdownMenu trigger={<Button type="button" variant="ghost" compact size="sm"
    aria-label={label + ' sort, ' + (value === 'none' ? 'unsorted' : value)} rightIcon={<SortIcon aria-hidden="true" />}>
    {label}
  </Button>} items={[
    { id: 'asc', label: 'Sort ascending', onClick: () => onSortChange('ascending'), disabled: value === 'ascending' },
    { id: 'desc', label: 'Sort descending', onClick: () => onSortChange('descending'), disabled: value === 'descending' },
    { id: 'clear', label: 'Clear sorting', onClick: () => onSortChange('none'), disabled: value === 'none' },
  ]} />
}
