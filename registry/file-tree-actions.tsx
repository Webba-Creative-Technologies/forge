'use client'

import { FolderOpen16Regular } from '@fluentui/react-icons'
import { Button, Card, FileTree, HStack, Text, VStack } from 'wss3-forge'
import type { TreeNode } from 'wss3-forge'

export interface FileTreeActionsProps {
  files: TreeNode[]
  selectedId?: string
  onSelect: (id: string) => void
  onOpen?: (id: string) => void
}

function find(files: TreeNode[], id: string | undefined): TreeNode | undefined {
  if (!id) return
  for (const item of files) {
    if (item.id === id) return item
    const match = item.children && find(item.children, id)
    if (match) return match
  }
}

export function FileTreeActions({ files, selectedId, onSelect, onOpen }: FileTreeActionsProps) {
  const selected = find(files, selectedId)
  const canOpen = selected && !selected.disabled && !selected.hasChildren && !selected.children?.length
  return (
    <Card variant="outlined" padding="sm">
      <VStack gap="sm">
        <Text weight="semibold">Project files</Text>
        <FileTree data={files} aria-label="Project files" selectedIds={selectedId ? [selectedId] : []}
          onSelect={node => onSelect(node.id)} />
        {onOpen && <HStack gap="sm" align="center" justify="between" wrap>
          <Text role="status" size="xs" color="secondary" style={{ minInlineSize: 0, overflowWrap: 'anywhere' }}>
            {canOpen ? selected.label : 'Select a file to open.'}
          </Text>
          <Button type="button" variant="secondary" size="sm" icon={<FolderOpen16Regular />} disabled={!canOpen}
            onClick={() => { if (canOpen) onOpen(selected.id) }}>Open selected file</Button>
        </HStack>}
      </VStack>
    </Card>
  )
}
