'use client'

import { MoreHorizontal16Regular } from '@fluentui/react-icons'
import { DropdownMenu, HStack, Button, Text, type DropdownItem } from 'wss3-forge'

export interface RowActionsProps<Row> {
  row: Row
  label: string
  detail?: string
  actions: readonly (Omit<DropdownItem, 'onClick'> & { onSelect: (row: Row) => void })[]
}

export function RowActions<Row>({ row, label, detail, actions }: RowActionsProps<Row>) {
  return <HStack wrap gap="sm" align="center" justify="between">
    <Text weight="medium">{label}</Text>
    <HStack gap="xs" align="center">
      {detail && <Text size="sm" color="secondary">{detail}</Text>}
      {actions.length > 0 && <DropdownMenu align="right" items={actions.map(({ onSelect, ...action }) => ({ ...action, onClick: () => onSelect(row) }))}
        trigger={<Button type="button" variant="ghost" aria-label={'Actions for ' + label}
          size="icon-sm" icon={<MoreHorizontal16Regular aria-hidden="true" />} />} />}
    </HStack>
  </HStack>
}
