'use client'

import { AddSquare20Regular } from '@fluentui/react-icons'
import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from 'wss3-forge'

export interface EmptyStateCreateProps {
  title: string
  description?: string
  createLabel: string
  onCreate: () => void
}

export function EmptyStateCreate({ title, description, createLabel, onCreate }: EmptyStateCreateProps) {
  return <Empty variant="background">
    <EmptyHeader>
      <EmptyMedia><AddSquare20Regular aria-hidden="true" /></EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      {description && <EmptyDescription>{description}</EmptyDescription>}
    </EmptyHeader>
    <EmptyContent><Button type="button" onClick={onCreate}>{createLabel}</Button></EmptyContent>
  </Empty>
}
