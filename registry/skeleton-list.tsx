'use client'

import type { ReactNode } from 'react'
import { FieldDescription, Item, ItemContent, ItemGroup, ItemMedia, Skeleton, VStack } from 'wss3-forge'

export interface SkeletonListProps {
  loading: boolean
  rows?: number
  loadingLabel?: string
  children: ReactNode
}

export function SkeletonList({ loading, rows = 3, loadingLabel = 'Loading list…', children }: SkeletonListProps) {
  return <>
    {loading && <FieldDescription role="status">{loadingLabel}</FieldDescription>}
    <div aria-busy={loading}>
      {loading ? <ItemGroup aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => <Item key={index} size="sm">
          <ItemMedia variant="icon"><Skeleton variant="circular" width={32} /></ItemMedia>
          <ItemContent>
            <VStack gap="xs" align="stretch"><Skeleton width="min(10rem, 75%)" height={14} /><Skeleton width="min(6rem, 50%)" height={12} /></VStack>
          </ItemContent>
        </Item>)}
      </ItemGroup> : children}
    </div>
  </>
}
