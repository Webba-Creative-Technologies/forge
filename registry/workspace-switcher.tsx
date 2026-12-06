'use client'

import { Combobox, type ComboboxOption } from 'wss3-forge'

export interface WorkspaceSwitcherProps {
  workspaces: readonly ComboboxOption[]
  value: string
  onChange: (workspaceId: string) => void
}

export function WorkspaceSwitcher({ workspaces, value, onChange }: WorkspaceSwitcherProps) {
  return <Combobox label="Workspace" options={[...workspaces]} value={value} onValueChange={onChange}
    placeholder="Choose workspace" searchPlaceholder="Find workspace" emptyMessage="No matching workspaces" />
}
