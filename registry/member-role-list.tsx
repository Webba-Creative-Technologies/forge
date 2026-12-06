'use client'

import { PersonCircle20Regular } from '@fluentui/react-icons'
import { Avatar, Badge, Button, Card, Heading, HStack, Item, ItemGroup, Text, Tooltip, VStack } from 'wss3-forge'

export interface MemberRole {
  id: string
  name: string
  role: string
  email?: string
  avatar?: string
}

export interface MemberRoleListProps {
  members: readonly MemberRole[]
  onView?: (member: MemberRole) => void
}

export function MemberRoleList({ members, onView }: MemberRoleListProps) {
  return (
    <Card variant="outlined" padding="md">
      <VStack gap="md">
        <HStack gap="sm" align="center" justify="between">
          <Heading level={3} size="md">Members</Heading>
          <Text size="xs" color="secondary">{members.length === 1 ? '1 member' : `${members.length} members`}</Text>
        </HStack>
        {members.length > 0 && <ItemGroup aria-label="Members" style={{ gap: 'var(--spacing-md)' }}>
          {members.map(member => <Item key={member.id} role="listitem" variant="plain" size="sm"
            media={<Avatar src={member.avatar} name={member.name} size="sm" />}
            title={member.name}
            description={<VStack gap="xs" align="start">
              {member.email && <Text color="secondary" size="xs">{member.email}</Text>}
              <Badge size="sm" variant="secondary">{member.role}</Badge>
            </VStack>}
            actions={onView && <Tooltip content="View member"><Button size="icon-sm" type="button" variant="ghost"
              aria-label={`View ${member.name}`} onClick={() => onView(member)} icon={<PersonCircle20Regular aria-hidden="true" />} /></Tooltip>} />)}
        </ItemGroup>}
        {members.length === 0 && <Text color="secondary">No members.</Text>}
      </VStack>
    </Card>
  )
}
