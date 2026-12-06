'use client'

import { Search20Regular } from '@fluentui/react-icons'
import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from 'wss3-forge'

export interface NoSearchResultsProps {
  query?: string
  onReset: () => void
}

export function NoSearchResults({ query, onReset }: NoSearchResultsProps) {
  return <Empty variant="background">
    <EmptyHeader>
      <EmptyMedia><Search20Regular aria-hidden="true" /></EmptyMedia>
      <EmptyTitle>No results</EmptyTitle>
      <EmptyDescription>{query?.trim() ? 'No items match “' + query.trim() + '”.' : 'No items match the current filters.'}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent><Button type="button" variant="secondary" onClick={onReset}>Reset search</Button></EmptyContent>
  </Empty>
}
