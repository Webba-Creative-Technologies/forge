'use client'

import { useRef, useState } from 'react'
import { Delete20Regular, Document20Regular } from '@fluentui/react-icons'
import { Card, AlertDialog, Empty, EmptyHeader, EmptyTitle, FieldError, HStack, Button, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle, Text, Tooltip, VStack } from 'wss3-forge'

export interface ListFile {
  id: string
  name: string
  metadata?: string
}

export interface FileListDeleteProps {
  files: readonly ListFile[]
  onDelete: (id: string) => Promise<void> | void
}

export function FileListDelete({ files, onDelete }: FileListDeleteProps) {
  const [selected, setSelected] = useState<ListFile | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  async function remove() {
    if (!selected || pending) return
    setPending(true)
    setError('')
    try {
      await onDelete(selected.id)
      setSelected(null)
      requestAnimationFrame(() => {
        const list = listRef.current
        if (list && list.ownerDocument.activeElement === list.ownerDocument.body) list.focus()
      })
    } catch {
      setError('The file could not be deleted. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Card variant="outlined" padding="sm">
      <VStack gap="sm">
        <HStack gap="sm" align="center" justify="between">
          <Text weight="semibold">Files</Text>
          <Text role="status" size="xs" color="secondary">{files.length === 1 ? '1 file' : `${files.length} files`}</Text>
        </HStack>
        <div ref={listRef} role="list" aria-label="Files" tabIndex={-1}>
          <ItemGroup role="presentation" style={{ gap: 'var(--spacing-xs)' }}>
            {files.map(file => (
              <Item role="listitem" key={file.id} variant="outlined" size="sm">
                <ItemMedia variant="icon"><Document20Regular aria-hidden="true" /></ItemMedia>
                <ItemContent>
                  <ItemTitle>{file.name}</ItemTitle>
                  {file.metadata && <ItemDescription>{file.metadata}</ItemDescription>}
                </ItemContent>
                <ItemActions>
                  <Tooltip content="Delete file"><Button size="icon-sm" type="button" variant="ghost" tone="danger"
                    aria-label={`Delete ${file.name}`}
                    onClick={() => { setError(''); setSelected(file) }}><Delete20Regular /></Button></Tooltip>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </div>
        {files.length === 0 && <Empty><EmptyHeader><EmptyTitle>No files remain.</EmptyTitle></EmptyHeader></Empty>}
        <AlertDialog open={!!selected} variant="danger" title={`Delete ${selected?.name ?? 'file'}?`}
          description="The file will be removed from this list." confirmText="Delete file" loading={pending}
          onConfirm={remove} onOpenChange={open => { if (!open && !pending) setSelected(null) }}>
          {error && <FieldError>{error}</FieldError>}
        </AlertDialog>
      </VStack>
    </Card>
  )
}
