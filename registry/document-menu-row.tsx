'use client'

import { Document20Regular, MoreHorizontal20Regular } from '@fluentui/react-icons'
import { Card, DropdownMenu, Button, Item, Text } from 'wss3-forge'
import type { DropdownItem } from 'wss3-forge'

export interface DocumentMenuRowProps {
  title: string
  href?: string
  subtitle?: string
  actions: DropdownItem[]
}

export function DocumentMenuRow({ title, href, subtitle, actions }: DocumentMenuRowProps) {
  return (
    <Card variant="outlined" padding="sm">
      <Item variant="plain" size="sm" media={<Document20Regular aria-hidden="true" style={{ color: 'var(--text-secondary)' }} />}
        title={href ? <Button href={href} variant="ghost" size="sm">{title}</Button> : <Text weight="semibold">{title}</Text>}
        description={subtitle}
        actions={actions.length > 0 && <DropdownMenu align="right" items={actions}
          trigger={<Button type="button" variant="ghost" size="icon"
            aria-label={`Actions for ${title}`} icon={<MoreHorizontal20Regular aria-hidden="true" />} />} />} />
    </Card>
  )
}
