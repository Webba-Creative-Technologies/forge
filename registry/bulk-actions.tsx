'use client'

import type { ReactNode } from 'react'
import { Badge, Button, HStack, Text } from 'wss3-forge'

export interface BulkAction {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  onClick: (ids: readonly string[]) => void
}

export interface BulkActionsProps {
  selectedIds: readonly string[]
  actions: readonly BulkAction[]
  onClear: () => void
  busyAction?: string
}

export function BulkActions({ selectedIds, actions, onClear, busyAction }: BulkActionsProps) {
  const ids = [...new Set(selectedIds)]
  if (!ids.length) return <Text color="muted" size="sm">Select items to use bulk actions.</Text>
  return <div role="group" aria-label="Bulk actions">
    <HStack gap="sm" align="center" wrap>
      <span role="status"><Badge variant="secondary">{ids.length} selected</Badge></span>
      {actions.map(action => <Button key={action.id} type="button" variant="secondary" size="sm"
        icon={action.icon} disabled={action.disabled || Boolean(busyAction)} loading={busyAction === action.id}
        onClick={() => action.onClick(ids)}>{action.label}</Button>)}
      <Button type="button" variant="secondary" size="sm" disabled={Boolean(busyAction)} onClick={onClear}>Clear selection</Button>
    </HStack>
  </div>
}
