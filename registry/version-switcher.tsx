'use client'

import { Badge, HStack, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'wss3-forge'

export interface VersionSwitcherProps {
  versions: readonly { id: string; label: string; channel?: 'stable' | 'preview' | 'archived'; disabled?: boolean }[]
  value: string
  onChange: (versionId: string) => void
}

export function VersionSwitcher({ versions, value, onChange }: VersionSwitcherProps) {
  const channel = versions.find(version => version.id === value)?.channel
  return <HStack gap="sm" align="center" wrap>
    <Select value={value} disabled={!versions.length} onValueChange={onChange}>
      <SelectTrigger aria-label="Documentation version" size="sm"><SelectValue placeholder="Choose version" /></SelectTrigger>
      <SelectContent position="popper" align="start">
        {versions.map(version => <SelectItem key={version.id} value={version.id} disabled={version.disabled}>{version.label}</SelectItem>)}
      </SelectContent>
    </Select>
    {channel && <Badge variant={channel === 'preview' ? 'info' : 'default'}>
      {channel === 'preview' ? 'Preview' : channel === 'stable' ? 'Stable' : 'Archived'}
    </Badge>}
  </HStack>
}
