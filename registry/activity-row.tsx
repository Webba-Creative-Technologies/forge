'use client'

import { History20Regular } from '@fluentui/react-icons'
import { Button, Card, Item, Text, VStack } from 'wss3-forge'

export interface ActivityRowProps {
  title: string
  detail: string
  dateTime: string
  timeLabel: string
  actionLabel?: string
  onAction?: () => void
}

export function ActivityRow({ title, detail, dateTime, timeLabel, actionLabel = 'View activity', onAction }: ActivityRowProps) {
  return (
    <Card variant="outlined" padding="sm">
      <Item as="article" variant="plain" size="sm" title={title}
        media={<History20Regular aria-hidden="true" style={{ color: 'var(--text-secondary)' }} />}
        description={<VStack gap="xs"><Text color="secondary" size="sm">{detail}</Text>
          <Text color="secondary" size="xs"><time dateTime={dateTime}>{timeLabel}</time></Text></VStack>}
        actions={onAction && <Button type="button" variant="secondary" size="sm" onClick={onAction}>{actionLabel}</Button>} />
    </Card>
  )
}
