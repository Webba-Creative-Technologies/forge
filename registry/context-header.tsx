'use client'

import { Breadcrumbs, Heading, HStack, Text, VStack, type BreadcrumbItem } from 'wss3-forge'
import type { ReactNode } from 'react'

export interface ContextHeaderProps {
  title: string
  trail: readonly BreadcrumbItem[]
  subtitle?: string
  actions?: ReactNode
}

export function ContextHeader({ title, trail, subtitle, actions }: ContextHeaderProps) {
  return <VStack as="header" gap="sm">
    {trail.length > 0 && <Breadcrumbs items={[...trail, { label: title }]} showHome={false} size="sm" />}
    <HStack justify="between" align="center" gap="md" wrap>
      <VStack align="start" gap="xs">
        <Heading level={2}>{title}</Heading>
        {subtitle && <Text color="secondary" size="sm">{subtitle}</Text>}
      </VStack>
      {actions}
    </HStack>
  </VStack>
}
