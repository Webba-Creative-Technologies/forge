'use client'

import { ArrowClockwise16Regular } from '@fluentui/react-icons'
import { Badge, Button, Card, CardDescription, CardFooter, CardHeader, CardTitle, HStack } from 'wss3-forge'

export interface StatusSummaryProps {
  title: string
  status: 'operational' | 'degraded' | 'offline'
  details?: string
  refreshing?: boolean
  onRefresh?: () => void
}

const statuses = {
  operational: { label: 'Operational', variant: 'success' },
  degraded: { label: 'Degraded', variant: 'warning' },
  offline: { label: 'Offline', variant: 'error' },
} as const

export function StatusSummary({ title, status, details, refreshing = false, onRefresh }: StatusSummaryProps) {
  const selected = statuses[status]

  return (
    <Card padding="md" variant="outlined">
      <CardHeader>
        <HStack gap="sm" align="center" justify="between" wrap>
          <CardTitle>{title}</CardTitle>
          <span role="status"><Badge variant={selected.variant}>{selected.label}</Badge></span>
        </HStack>
        {details && <CardDescription>{details}</CardDescription>}
      </CardHeader>
      {onRefresh && <CardFooter>
          <Button type="button" variant="secondary" size="sm" loading={refreshing}
            icon={<ArrowClockwise16Regular />} onClick={onRefresh}>Refresh status</Button>
      </CardFooter>}
    </Card>
  )
}
