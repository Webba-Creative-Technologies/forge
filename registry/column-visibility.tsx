'use client'

import { TableColumnTopBottom16Regular } from '@fluentui/react-icons'
import { Button, Checkbox, FieldGroup, FieldLegend, FieldSet, Popover } from 'wss3-forge'

export interface ColumnVisibilityProps {
  columns: readonly { id: string; label: string; required?: boolean }[]
  visible: readonly string[]
  onVisibleChange: (ids: string[]) => void
}

export function ColumnVisibility({ columns, visible, onVisibleChange }: ColumnVisibilityProps) {
  return <Popover ariaLabel="Column visibility" position="bottom" align="start" width="auto"
    trigger={<Button type="button" variant="secondary" size="sm" icon={<TableColumnTopBottom16Regular aria-hidden="true" />}>Columns</Button>}
    content={<FieldSet>
      <FieldLegend>Visible columns</FieldLegend>
      <FieldGroup>
        {columns.map(column => <Checkbox key={column.id} label={column.label}
          checked={column.required || visible.includes(column.id)} disabled={column.required}
          onCheckedChange={checked => {
            const next = new Set(visible)
            if (checked) next.add(column.id)
            else next.delete(column.id)
            for (const entry of columns) if (entry.required) next.add(entry.id)
            onVisibleChange([...next])
          }} />)}
      </FieldGroup>
    </FieldSet>} />
}
