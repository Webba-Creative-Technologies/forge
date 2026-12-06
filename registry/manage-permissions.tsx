'use client'

import { useState } from 'react'
import { Avatar, Badge, Card, FieldDescription, FieldError, Heading, Item, ItemGroup, Select, Text, VStack } from 'wss3-forge'

export interface PermissionMember {
  id: string
  name: string
  role: 'viewer' | 'editor' | 'owner'
}

export interface ManagePermissionsProps {
  members: readonly PermissionMember[]
  onRoleChange: (id: string, role: Exclude<PermissionMember['role'], 'owner'>) => Promise<void> | void
}

export function ManagePermissions({ members, onRoleChange }: ManagePermissionsProps) {
  const [pending, setPending] = useState<string>()
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  async function change(id: string, role: string) {
    if (pending || (role !== 'viewer' && role !== 'editor')) return
    setPending(id)
    setMessage('')
    setFailed(false)
    try {
      await onRoleChange(id, role)
      setMessage('Access updated.')
    } catch {
      setFailed(true)
      setMessage('Access could not be updated. Try again.')
    } finally {
      setPending(undefined)
    }
  }

  return (
    <Card variant="outlined" padding="md">
      <VStack gap="sm">
        <Heading level={3} size="md">Workspace access</Heading>
        {members.length > 0 && <ItemGroup aria-label="Workspace members" style={{ gap: 'var(--spacing-md)' }}>
          {members.map(member => <Item key={member.id} role="listitem" size="sm" variant="plain"
            media={<Avatar name={member.name} size="sm" />} title={<Text weight="medium" style={{ overflowWrap: 'anywhere' }}>{member.name}</Text>}
            actions={member.role === 'owner' ? <Badge variant="secondary">Owner</Badge> : (
              <Select aria-label={`Access for ${member.name}`} size="sm" value={member.role} disabled={!!pending}
                style={{ width: 'auto' }} onValueChange={role => change(member.id, role)}
                options={[{ value: 'viewer', label: 'Viewer' }, { value: 'editor', label: 'Editor' }]} />
            )} />)}
        </ItemGroup>}
        {members.length === 0 && <FieldDescription>No members have access.</FieldDescription>}
        {failed && <FieldError>{message}</FieldError>}
        <FieldDescription role="status">{failed ? '' : message}</FieldDescription>
      </VStack>
    </Card>
  )
}
