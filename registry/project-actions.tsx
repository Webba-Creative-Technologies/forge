'use client'

import { Archive16Regular, ArrowUndo16Regular, Edit16Regular, MoreHorizontal16Regular } from '@fluentui/react-icons'
import { Badge, DropdownMenu, HStack, Button, Empty, EmptyHeader, EmptyTitle, Item, ItemGroup } from 'wss3-forge'

export interface ProjectActionsProps {
  projects: readonly { id: string; name: string; status: 'active' | 'archived' }[]
  onOpen: (id: string) => void
  onRename: (id: string) => void
  onToggleArchive: (id: string, archived: boolean) => void
}

export function ProjectActions({ projects, onOpen, onRename, onToggleArchive }: ProjectActionsProps) {
  if (!projects.length) return <Empty><EmptyHeader><EmptyTitle>No projects yet</EmptyTitle></EmptyHeader></Empty>
  return <ItemGroup aria-label="Projects" style={{ gap: 'var(--spacing-xs)' }}>
    {projects.map(project => {
      const archived = project.status === 'archived'
      const actionLabel = 'Actions for ' + project.name
      return <Item key={project.id} role="listitem" size="sm" variant="plain"
        title={<Button type="button" variant="ghost" size="sm" onClick={() => onOpen(project.id)}>{project.name}</Button>}
        actions={<HStack gap="xs" align="center">
          <Badge size="sm" variant={archived ? 'secondary' : 'success'}>{archived ? 'Archived' : 'Active'}</Badge>
          <DropdownMenu align="right" trigger={<Button type="button" variant="ghost" aria-label={actionLabel} size="icon-sm"
            icon={<MoreHorizontal16Regular aria-hidden="true" />} />}
            items={[
              { id: 'rename', label: 'Rename', icon: <Edit16Regular aria-hidden="true" />, onClick: () => onRename(project.id) },
              { id: 'archive', label: archived ? 'Restore' : 'Archive', icon: archived ? <ArrowUndo16Regular aria-hidden="true" /> : <Archive16Regular aria-hidden="true" />,
                onClick: () => onToggleArchive(project.id, !archived) },
            ]} />
        </HStack>} />
    })}
  </ItemGroup>
}
