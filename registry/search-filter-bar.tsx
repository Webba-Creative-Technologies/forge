'use client'

import { Button, HStack, SearchInput, Select } from 'wss3-forge'

export interface SearchFilterValue {
  query: string
  filter: string
}

export interface SearchFilterBarProps {
  value: SearchFilterValue
  onValueChange: (value: SearchFilterValue) => void
  filters: readonly { value: string; label: string }[]
  searchLabel?: string
  filterLabel?: string
}

export function SearchFilterBar({ value, onValueChange, filters, searchLabel = 'Search', filterLabel = 'Filter' }: SearchFilterBarProps) {
  return <HStack gap="sm" align="center" wrap role="group" aria-label="Search filters">
    <SearchInput size="sm" aria-label={searchLabel} placeholder={searchLabel} value={value.query} style={{ flex: '1 1 11rem', minWidth: 0 }}
      onValueChange={query => onValueChange({ ...value, query })} />
    <Select aria-label={filterLabel} size="sm" placeholder="All" value={value.filter} style={{ width: 'auto', maxWidth: '100%' }}
      options={[{ value: '', label: 'All' }, ...filters]} onValueChange={filter => onValueChange({ ...value, filter })} />
    <Button type="button" variant="secondary" size="sm" disabled={!value.query && !value.filter}
      onClick={() => onValueChange({ query: '', filter: '' })}>Reset filters</Button>
  </HStack>
}
