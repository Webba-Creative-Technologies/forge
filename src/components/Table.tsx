import { TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRoot, TableRow } from './TableParts'
import { forwardRef, useEffect, useId, useState, useMemo, type ReactNode, type ReactElement, type ComponentPropsWithoutRef, type RefAttributes } from 'react'
import {
  ChevronUp16Regular,
  ChevronDown16Regular,
  ChevronLeft16Regular,
  ChevronRight16Regular,
  Table20Regular,
  ArrowSort16Regular,
  Filter20Regular,
  Dismiss16Regular,
  MoreHorizontal20Regular
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Checkbox, SearchInput } from './Input'
import { Select } from './Select'
import { useContextMenu, type DropdownItem } from './Dropdown'
import { useIsMobile } from '../hooks/useResponsive'
import { useForge } from './ForgeProvider'
import { TableScrollRegion } from './TableScrollRegion'
import { buildTableRows, filterTableRows, flattenTableRows, sortTableRows } from './tableRows'

// TABLE TYPES
export interface TableColumn<T> {
  key: keyof T | string
  header: string
  width?: string | number
  sortable?: boolean
  render?: (value: any, row: T, index: number) => ReactNode
  align?: 'left' | 'center' | 'right'
  filterable?: boolean
}

export interface TableFilter {
  key: string
  label: string
  options: Array<{ value: string; label: string }>
}

export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

export interface TableQuery {
  /** Page index, starting at 1. */
  page: number
  search: string
  filters: Record<string, string>
  sort: TableSort | null
}

export interface TableRemoteState {
  query: TableQuery
  onQueryChange: (query: TableQuery) => void
  /** Total rows for the current query, when the server reports a count. */
  totalRows?: number
  /** Whether another page exists when the total is unknown. */
  hasNextPage?: boolean
}

export interface TableProps<T> {
  data: T[]
  columns: TableColumn<T>[]
  keyField?: keyof T
  /** Stable, unique identity for each row. Takes precedence over keyField. */
  getRowKey?: (row: T) => string | number
  /** Label used for each row's selection, actions and expansion controls. */
  getRowLabel?: (row: T) => string
  /** Return immediate children of a row. Rows without children have no expand control. */
  getSubRows?: (row: T) => readonly T[] | null | undefined
  /** Controlled keys of expanded rows. Uses getRowKey or keyField. */
  expandedKeys?: readonly string[]
  /** Initially expanded rows when expandedKeys is omitted. */
  defaultExpandedKeys?: readonly string[]
  onExpandedKeysChange?: (keys: string[]) => void
  /** Use caller-provided rows and emit remote query changes. */
  remote?: TableRemoteState
  // Header
  title?: string
  subtitle?: string
  'aria-label'?: string
  // Search
  searchable?: boolean
  searchPlaceholder?: string
  searchKeys?: (keyof T)[]
  // Filters
  filters?: TableFilter[]
  activeFilters?: Record<string, string>
  defaultFilters?: Record<string, string>
  onFilterChange?: (key: string, value: string | null) => void
  // Selection
  selectable?: boolean
  selectedKeys?: string[]
  defaultSelectedKeys?: string[]
  onSelectionChange?: (keys: string[]) => void
  // Sorting
  sortable?: boolean
  defaultSort?: TableSort
  // Pagination
  pagination?: boolean
  pageSize?: number
  /** Show a rows-per-page selector with these choices in the pagination footer. */
  pageSizeOptions?: readonly number[]
  onPageSizeChange?: (pageSize: number) => void
  // Actions
  onRowClick?: (row: T) => void
  rowActions?: (row: T) => DropdownItem[]
  globalActions?: ReactNode
  bulkActions?: (selectedKeys: string[]) => ReactNode
  // States
  loading?: boolean
  error?: string
  onRetry?: () => void
  // Styling
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  noPadding?: boolean
  emptyMessage?: string
  emptyIcon?: ReactNode
}

// SKELETON ROW
function SkeletonRow({ columns, compact }: { columns: number; compact: boolean }) {
  const cellPadding = compact ? '0.5rem 0.75rem' : '0.875rem 1rem'

  return (
    <tr aria-hidden="true">
      {Array.from({ length: columns }).map((_, idx) => (
        <td key={idx} style={{ padding: cellPadding }}>
          <div
            style={{
              height: 16,
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-xs)',
              width: idx === 0 ? '60%' : idx === columns - 1 ? '40%' : '80%',
              animation: 'var(--forge-motion-animation, pulse 1.5s ease-in-out infinite)'
            }}
          />
        </td>
      ))}
    </tr>
  )
}

// FILTER CHIP
interface FilterChipProps {
  label: string
  value: string
  onClear: () => void
}

function FilterChip({ label, value, onClear }: FilterChipProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.25rem 0.5rem 0.25rem 0.75rem',
        backgroundColor: 'var(--bg-active)',
        borderRadius: 16,
        fontSize: '0.75rem',
        color: 'var(--brand-text)'
      }}
    >
      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
      <button
        type="button"
        aria-label={`Clear ${label} filter`}
        onClick={onClear}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 16,
          height: 16,
          borderRadius: '50%',
          border: 'none',
          backgroundColor: 'transparent',
          color: 'var(--brand-text)',
          cursor: 'pointer',
          padding: 0
        }}
        className="interactive-icon"
      >
        <Dismiss16Regular style={{ fontSize: 12 }} />
      </button>
    </div>
  )
}

// TABLE COMPONENT
export type SemanticTableProps = ComponentPropsWithoutRef<'table'>
function TableRowActions({ label, items }: { label: string; items: DropdownItem[] }) {
  const { getTriggerProps, ContextMenuComponent } = useContextMenu()
  return <>
    <Button variant="ghost" {...getTriggerProps(items, { openOnClick: true, label: 'Actions' })}
      type="button" icon={<MoreHorizontal20Regular />} size="icon-sm" aria-label={`Actions for ${label}`} />
    {ContextMenuComponent}
  </>
}

export const Table = forwardRef<HTMLTableElement, TableProps<Record<string, any>> | SimpleTableProps | SemanticTableProps>(function Table(props, ref) {
  if ('data' in props) return <DataTable {...props} />
  if ('headers' in props) return <TableFromRows {...props} ref={ref} />
  return <TableRoot {...props} ref={ref} />
}) as {
  (props: SemanticTableProps & { data?: never; columns?: never; headers?: never; rows?: never } & RefAttributes<HTMLTableElement>): ReactElement
  (props: SimpleTableProps & RefAttributes<HTMLTableElement>): ReactElement
  <T extends Record<string, any>>(props: TableProps<T>): ReactElement
}

function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyField = 'id' as keyof T,
  getRowKey,
  getRowLabel,
  getSubRows,
  expandedKeys: controlledExpansion,
  defaultExpandedKeys,
  onExpandedKeysChange,
  remote,
  // Header
  title,
  subtitle,
  'aria-label': ariaLabel,
  // Search
  searchable = true,
  searchPlaceholder = 'Search...',
  searchKeys,
  // Filters
  filters,
  activeFilters: controlledFilters,
  defaultFilters,
  onFilterChange,
  // Selection
  selectable = false,
  selectedKeys: controlledSelection,
  defaultSelectedKeys,
  onSelectionChange,
  // Sorting
  sortable = true,
  defaultSort,
  // Pagination
  pagination = true,
  pageSize = 10,
  pageSizeOptions,
  onPageSizeChange,
  // Actions
  onRowClick,
  rowActions,
  globalActions,
  bulkActions,
  // States
  loading = false,
  error,
  onRetry,
  // Styling
  striped = false,
  compact = false,
  stickyHeader = true,
  noPadding = false,
  emptyMessage = 'No data',
  emptyIcon
}: TableProps<T>) {
  const { shadows } = useForge()
  const isMobile = useIsMobile()
  const titleId = useId()
  const filterPanelId = useId()
  const [localSort, setLocalSort] = useState<TableSort | null>(defaultSort ?? null)
  const [localPage, setLocalPage] = useState(1)
  const [localPageSize, setLocalPageSize] = useState(pageSize)
  const [localFilters, setLocalFilters] = useState(defaultFilters ?? {})
  const [localSelection, setLocalSelection] = useState(defaultSelectedKeys ?? [])
  const [localExpansion, setLocalExpansion] = useState(defaultExpandedKeys ?? [])
  const [filterExpansion, setFilterExpansion] = useState<{ criteria: string; collapsed: string[] } | null>(null)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const [focusedActionRow, setFocusedActionRow] = useState<string | null>(null)
  const [localSearch, setLocalSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const activeFilters = remote?.query.filters ?? controlledFilters ?? localFilters
  const searchQuery = remote?.query.search ?? localSearch
  const sort = remote ? remote.query.sort : localSort
  const selectedKeys = controlledSelection ?? localSelection
  const expandedKeys = controlledExpansion ?? localExpansion
  const isRemote = remote !== undefined
  useEffect(() => { setLocalPageSize(pageSize) }, [pageSize])
  const rowsPerPage = Number.isFinite(localPageSize) ? Math.max(1, Math.trunc(localPageSize)) : 10
  const availablePageSizes = pageSizeOptions
    ? [...new Set([...pageSizeOptions, rowsPerPage].filter(size => Number.isSafeInteger(size) && size > 0))].sort((a, b) => a - b)
    : []

  const keyedRows = useMemo(() => buildTableRows(data, row => getRowKey?.(row) ?? row[keyField], getSubRows),
    [data, keyField, getRowKey, getSubRows])
  const hasRowGroups = keyedRows.some(node => node.children.length > 0)
  const filterEntries = useMemo(() => Object.entries(activeFilters)
    .filter(([, value]) => value).sort(([a], [b]) => a.localeCompare(b)), [activeFilters])
  const search = searchQuery.trim().toLowerCase()
  const criteria = !isRemote && hasRowGroups && controlledExpansion === undefined && (search || filterEntries.length)
    ? JSON.stringify([search, filterEntries]) : ''
  useEffect(() => {
    setFilterExpansion(previous => previous?.criteria === criteria ? previous : null)
  }, [criteria])

  const filteredRows = useMemo(() => {
    if (isRemote) return keyedRows
    const keys = searchKeys ?? columns.map(column => column.key)
    if (!search && !filterEntries.length) return keyedRows
    return filterTableRows(keyedRows, row =>
      (!search || keys.some(key => String(row[key] ?? '').toLowerCase().includes(search))) &&
      filterEntries.every(([key, value]) => String(row[key]) === value)
    )
  }, [isRemote, keyedRows, search, searchKeys, columns, filterEntries])

  const matchingRows = useMemo(() => hasRowGroups && (selectable || criteria)
    ? flattenTableRows(filteredRows) : filteredRows, [filteredRows, hasRowGroups, selectable, criteria])
  const expansion = useMemo(() => {
    if (!criteria) return new Set(expandedKeys)
    // Reveal matching descendants without rewriting the visitor's unfiltered expansion.
    const collapsed = new Set(filterExpansion?.criteria === criteria ? filterExpansion.collapsed : [])
    return new Set(matchingRows.filter(node => node.children.length && !collapsed.has(node.key)).map(node => node.key))
  }, [criteria, expandedKeys, filterExpansion, matchingRows])

  const sortedRows = useMemo(() => {
    if (isRemote || !sort) return filteredRows
    return sortTableRows(filteredRows, (a, b) => {
      const aVal = a[sort.key]
      const bVal = b[sort.key]
      if (aVal == null) return bVal == null ? 0 : 1
      if (bVal == null) return -1
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      return sort.direction === 'asc' ? comparison : -comparison
    })
  }, [isRemote, filteredRows, sort])

  const remoteTotal = remote?.totalRows
  const totalRows = isRemote
    ? remoteTotal !== undefined && Number.isFinite(remoteTotal) && remoteTotal >= 0 ? Math.trunc(remoteTotal) : undefined
    : filteredRows.length
  const totalPages = totalRows === undefined ? undefined : Math.max(1, Math.ceil(totalRows / rowsPerPage))
  const currentPage = isRemote
    ? remote.query.page > 0 && Number.isFinite(remote.query.page) ? Math.max(1, Math.trunc(remote.query.page)) : 1
    : Math.min(localPage, totalPages ?? 1)
  const canGoNext = totalPages === undefined ? !!remote?.hasNextPage : currentPage < totalPages
  const pageOffset = pagination ? (currentPage - 1) * rowsPerPage : 0
  const pageRows = isRemote || !pagination ? sortedRows : sortedRows.slice(pageOffset, pageOffset + rowsPerPage)
  const visibleRows = flattenTableRows(pageRows, expansion)

  useEffect(() => {
    if (!isRemote && currentPage !== localPage) setLocalPage(currentPage)
  }, [currentPage, localPage, isRemote])

  const selectionScope = matchingRows.map(({ key }) => key)
  const selection = new Set(selectedKeys)
  const allSelected = selectionScope.length > 0 && selectionScope.every(key => selection.has(key))
  const someSelected = !allSelected && selectionScope.some(key => selection.has(key))

  function updateSelection(keys: string[]) {
    if (controlledSelection === undefined) setLocalSelection(keys)
    onSelectionChange?.(keys)
  }

  function toggleAll() {
    if (allSelected) {
      const scope = new Set(selectionScope)
      updateSelection(selectedKeys.filter(key => !scope.has(key)))
      return
    }
    updateSelection([...new Set([...selectedKeys, ...selectionScope])])
  }

  function toggleExpanded(key: string) {
    const next = new Set(expansion)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    const keys = [...next]
    if (criteria) {
      const collapsed = new Set(filterExpansion?.criteria === criteria ? filterExpansion.collapsed : [])
      if (next.has(key)) collapsed.delete(key)
      else collapsed.add(key)
      setFilterExpansion({ criteria, collapsed: [...collapsed] })
    } else if (controlledExpansion === undefined) setLocalExpansion(keys)
    onExpandedKeysChange?.(keys)
  }

  function changeSearch(search: string) {
    if (remote) remote.onQueryChange({ ...remote.query, page: 1, search })
    else {
      setLocalSearch(search)
      setLocalPage(1)
    }
  }

  function changeFilters(next: Record<string, string>) {
    if (remote) {
      remote.onQueryChange({ ...remote.query, page: 1, filters: next })
      return
    }
    if (controlledFilters === undefined) setLocalFilters(next)
    setLocalPage(1)
    for (const key of new Set([...Object.keys(activeFilters), ...Object.keys(next)])) {
      if (activeFilters[key] !== next[key]) onFilterChange?.(key, next[key] || null)
    }
  }

  function changeFilter(key: string, value: string) {
    const next = { ...activeFilters }
    if (value) next[key] = value
    else delete next[key]
    changeFilters(next)
  }

  function handleSort(key: string) {
    const next: TableSort | null = sort?.key === key
      ? sort.direction === 'asc' ? { key, direction: 'desc' } : null
      : { key, direction: 'asc' }
    if (remote) remote.onQueryChange({ ...remote.query, page: 1, sort: next })
    else {
      setLocalSort(next)
      setLocalPage(1)
    }
  }

  function goToPage(page: number) {
    if (remote) remote.onQueryChange({ ...remote.query, page })
    else setLocalPage(page)
  }

  function changePageSize(value: string) {
    const next = Number(value)
    if (!Number.isSafeInteger(next) || next <= 0 || next === rowsPerPage) return
    setLocalPageSize(next)
    goToPage(1)
    onPageSizeChange?.(next)
  }

  const cellPadding = compact ? '0.5rem 0.75rem' : '0.875rem 1rem'
  const totalColumns = Math.max(1, columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0))
  const hasActiveFilters = Object.values(activeFilters).some(v => v)
  const showBulkActions = selectable && selectedKeys.length > 0 && bulkActions
  const hasHeader = title || subtitle || searchable || filters || globalActions || showBulkActions

  return (
    <div style={{
      backgroundColor: 'var(--bg-secondary)',
      ...{ '--field-surface': 'var(--bg-tertiary)' },
      borderRadius: 'var(--radius-lg)',
      boxShadow: shadows ? 'var(--shadow-card)' : undefined,
      overflow: 'hidden'
    }}>
      {/* Header */}
      {hasHeader && (
        <div style={{
          padding: noPadding ? 0 : '1rem 1.25rem'
        }}>
          {/* Title row */}
          {(title || subtitle) && (
            <div style={{
              marginBottom: (searchable || filters || globalActions) ? '1rem' : 0
            }}>
              {title && (
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  margin: 0
                }} id={titleId}>
                  {title}
                </h3>
              )}
              {subtitle && (
                <p style={{
                  fontSize: '0.8125rem',
                  color: 'var(--text-muted)',
                  margin: title ? '0.25rem 0 0' : 0
                }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Search, filters and actions row */}
          {(searchable || filters || globalActions) && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap'
            }}>
              {/* Search */}
              {searchable && (
                <SearchInput
                  aria-label="Search table"
                  value={searchQuery}
                  onValueChange={changeSearch}
                  placeholder={searchPlaceholder}
                  style={{ flex: '1 1 240px', maxWidth: 320, minWidth: 0 }}
                />
              )}

              {/* Filter button */}
              {filters && filters.length > 0 && (
                <Button
                  type="button"
                  aria-expanded={showFilters}
                  aria-controls={showFilters ? filterPanelId : undefined}
                  variant={hasActiveFilters ? 'primary' : 'ghost'}
                  size="sm"
                  icon={<Filter20Regular />}
                  onClick={() => setShowFilters(!showFilters)}
                  style={{ flexShrink: 0 }}
                >
                  Filters {hasActiveFilters && `(${Object.values(activeFilters).filter(Boolean).length})`}
                </Button>
              )}

              {/* Global actions */}
              {globalActions && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', maxWidth: '100%', marginInlineStart: 'auto' }}>
                  {globalActions}
                </div>
              )}
            </div>
          )}

          {/* Filters panel */}
          {showFilters && filters && (
            <div id={filterPanelId} style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '1rem',
              padding: '1rem',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 8
            }}>
              {filters.map(filter => (
                <div key={filter.key} style={{ minWidth: 'min(180px, 100%)' }}>
                  <span aria-hidden="true" style={{
                    display: 'block',
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.375rem'
                  }}>
                    {filter.label}
                  </span>
                  <Select
                    aria-label={filter.label}
                    value={activeFilters[filter.key] || ''}
                    options={[
                      { value: '', label: 'All' },
                      ...filter.options
                    ]}
                    onValueChange={value => changeFilter(filter.key, value)}
                    size="sm"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Active filters chips */}
          {hasActiveFilters && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginTop: '0.75rem'
            }}>
              {Object.entries(activeFilters).map(([key, value]) => {
                if (!value) return null
                const filter = filters?.find(f => f.key === key)
                const option = filter?.options.find(o => o.value === value)
                return (
                  <FilterChip
                    key={key}
                    label={filter?.label || key}
                    value={option?.label || value}
                    onClear={() => changeFilter(key, '')}
                  />
                )
              })}
              <button
                type="button"
                onClick={() => changeFilters({})}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.25rem 0.5rem'
                }}
                className="interactive-row"
              >
                Clear all
              </button>
            </div>
          )}
          {showBulkActions && (
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
              <span role="status" style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{selectedKeys.length} selected</span>
              {bulkActions(selectedKeys)}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      {loading && <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>Loading rows</span>}
      <TableScrollRegion label={`Scroll ${ariaLabel ?? title ?? 'table'} horizontally`} style={{ paddingInlineStart: noPadding ? 0 : '1.25rem', paddingTop: noPadding || hasHeader ? 0 : '1rem', paddingBottom: noPadding || pagination ? 0 : '1rem' }}>
        <div style={{ display: 'inline-block', minWidth: '100%', paddingInlineEnd: noPadding ? 0 : '1.25rem', boxSizing: 'border-box' }}>
          {/* Divider after header */}
          {hasHeader && (
            <div style={{
              height: 1,
              backgroundColor: 'var(--border-color)'
            }} />
          )}
          <table aria-label={ariaLabel} aria-labelledby={!ariaLabel && title ? titleId : undefined} aria-busy={loading || undefined} style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: compact ? '0.8125rem' : '0.875rem'
          }}>
          <thead>
            <tr style={{
              backgroundColor: 'var(--bg-tertiary)',
              position: stickyHeader ? 'sticky' : undefined,
              top: 0,
              zIndex: 1
            }}>
              {selectable && (
                <th scope="col" aria-label="Row selection" style={{
                  padding: cellPadding,
                  width: 56,
                  textAlign: 'center',
                  borderBottom: '1px solid var(--border-color)'
                }}>
                  <Checkbox
                    aria-label={isRemote ? 'Select all rows on this page' : 'Select all matching rows'}
                    checked={allSelected}
                    indeterminate={someSelected}
                    onCheckedChange={toggleAll}
                    disabled={loading || !!error || selectionScope.length === 0}
                    size="md"
                  />
                </th>
              )}
              {columns.map(col => {
                const isSorted = sort?.key === String(col.key)
                const canSort = col.sortable !== false && sortable
                const content = (
                  <>
                    {col.header}
                    {isSorted ? (
                      sort.direction === 'asc' ? <ChevronUp16Regular aria-hidden="true" /> : <ChevronDown16Regular aria-hidden="true" />
                    ) : canSort ? <ArrowSort16Regular aria-hidden="true" style={{ opacity: 0.55 }} /> : null}
                  </>
                )

                return (
                  <th
                    key={String(col.key)}
                    scope="col"
                    aria-sort={isSorted ? sort.direction === 'asc' ? 'ascending' : 'descending' : undefined}
                    style={{
                      padding: canSort ? 0 : cellPadding,
                      textAlign: col.align || 'start',
                      fontWeight: 600,
                      color: isSorted ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontSize: '0.6875rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      width: col.width,
                      whiteSpace: 'nowrap',
                      userSelect: 'none',
                      borderBottom: '1px solid var(--border-color)',
                      transition: 'color 0.15s ease'
                    }}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => handleSort(String(col.key))}
                        className="interactive-row"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          justifyContent: col.align || 'flex-start',
                          width: '100%',
                          padding: cellPadding,
                          font: 'inherit',
                          color: 'inherit',
                          letterSpacing: 'inherit',
                          textTransform: 'inherit',
                          background: 'none',
                          border: 'none',
                          outlineOffset: -2,
                          cursor: 'pointer'
                        }}
                      >
                        {content}
                      </button>
                    ) : content}
                  </th>
                )
              })}
              {rowActions && (
                <th scope="col" aria-label="Row actions" style={{
                  padding: cellPadding,
                  width: 60,
                  borderBottom: '1px solid var(--border-color)'
                }} />
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <SkeletonRow key={idx} columns={totalColumns} compact={compact} />
              ))
            ) : error ? (
              <tr>
                <td colSpan={totalColumns} style={{ padding: '2rem', textAlign: 'center' }}>
                  <div role="alert" style={{ color: 'var(--error-text)' }}>{error}</div>
                  {onRetry && <Button type="button" size="sm" variant="secondary" onClick={onRetry} style={{ margin: '0.75rem auto 0' }}>Retry</Button>}
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={totalColumns}
                  style={{
                    padding: '4rem 2rem',
                    textAlign: 'center'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}>
                    <div style={{
                      color: 'var(--text-muted)',
                      opacity: 0.4
                    }}>
                      {emptyIcon || <Table20Regular style={{ fontSize: 40 }} />}
                    </div>
                    <span role="status" style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.875rem'
                    }}>
                      {searchQuery ? `No results for "${searchQuery}"` : emptyMessage}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              visibleRows.map(({ row, key, children, depth }, idx) => {
                const isLastRow = idx === visibleRows.length - 1
                const customLabel = getRowLabel?.(row)
                const label = customLabel ?? `row ${pageOffset + idx + 1}`
                const isExpanded = expansion.has(key)
                const isSelected = selection.has(key)
                const isHovered = hoveredRow === key

                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? event => {
                      if (event.defaultPrevented || !(event.target instanceof Element) || !event.currentTarget.contains(event.target)) return
                      const control = event.target.closest('button, a[href], input, select, textarea, label, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="checkbox"], [role="switch"], [tabindex]')
                      if (!control || control === event.currentTarget) onRowClick(row)
                    } : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={onRowClick ? event => {
                      if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return
                      event.preventDefault()
                      onRowClick(row)
                    } : undefined}
                    onMouseEnter={() => setHoveredRow(key)}
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--bg-active)'
                        : isHovered
                          ? 'var(--bg-tertiary)'
                          : striped && idx % 2 === 1
                            ? 'var(--bg-subtle)'
                            : 'transparent',
                      cursor: onRowClick ? 'pointer' : 'default',
                      transition: 'background-color 0.15s ease'
                    }}
                  >
                    {selectable && (
                      <td
                        style={{
                          padding: cellPadding,
                          textAlign: 'center',
                          borderBottom: isLastRow ? 'none' : '1px solid var(--border-subtle)'
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <Checkbox
                          aria-label={`Select ${label}`}
                          checked={isSelected}
                          onCheckedChange={() => updateSelection(isSelected ? selectedKeys.filter(id => id !== key) : [...selectedKeys, key])}
                          size="md"
                        />
                      </td>
                    )}
                    {columns.map((col, columnIndex) => {
                      const value = row[col.key as keyof T]
                      const content = col.render ? col.render(value, row, idx) : String(value ?? '')
                      const expandLabel = customLabel ?? (
                        (typeof value === 'string' || typeof value === 'number') && String(value).trim() ? String(value) : label
                      )
                      return (
                        <td
                          key={String(col.key)}
                          style={{
                            padding: cellPadding,
                            textAlign: col.align || 'start',
                            color: 'var(--text-primary)',
                            borderBottom: isLastRow ? 'none' : '1px solid var(--border-subtle)'
                          }}
                        >
                          {hasRowGroups && columnIndex === 0 ? (
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)',
                              paddingInlineStart: `calc(var(--spacing-md) * ${depth})`,
                            }}>
                              {children.length ? (
                                <Button
                                  type="button"
                                  size="icon-xs"
                                  variant="ghost"
                                  icon={isExpanded ? <ChevronDown16Regular aria-hidden="true" /> : <ChevronRight16Regular aria-hidden="true" data-forge-table-directional="" />}
                                  aria-label={`Subrows for ${expandLabel}`}
                                  aria-expanded={isExpanded}
                                  style={{ flexShrink: 0 }}
                                  onClick={event => {
                                    event.stopPropagation()
                                    event.currentTarget.focus({ preventScroll: true })
                                    toggleExpanded(key)
                                  }}
                                />
                              ) : <span aria-hidden="true" style={{ flex: '0 0 var(--size-xs)', alignSelf: 'center', height: 'var(--size-xs)' }} />}
                              <div style={{ flex: 1 }}>{content}</div>
                            </div>
                          ) : content}
                        </td>
                      )
                    })}
                    {rowActions && (
                      <td
                        style={{
                          padding: cellPadding,
                          textAlign: 'center',
                          borderBottom: isLastRow ? 'none' : '1px solid var(--border-subtle)'
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <div
                          onFocus={() => setFocusedActionRow(key)}
                          onBlur={event => {
                            if (!event.currentTarget.contains(event.relatedTarget)) setFocusedActionRow(null)
                          }}
                          style={{
                            opacity: isMobile || isHovered || focusedActionRow === key ? 1 : 0,
                            transition: 'opacity 0.15s ease'
                          }}
                        >
                          <TableRowActions label={label} items={rowActions(row)} />
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
        </div>
      </TableScrollRegion>

      {/* Footer with pagination */}
      {pagination && (!loading || isRemote) && !error && (pageRows.length > 0 || currentPage > 1 || canGoNext) && (
        <div style={{ padding: noPadding ? 0 : '0 1.25rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: noPadding ? '0.75rem 0' : (isMobile ? '0.75rem 0' : '0.75rem 0'),
            borderTop: '1px solid var(--border-color)',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span role="status" style={{
            fontSize: isMobile ? '0.75rem' : '0.8125rem',
            color: 'var(--text-muted)'
          }}>
            {loading ? <span>Page {currentPage}</span> : totalRows === undefined ? (
              <span>Page {currentPage} · {pageRows.length} {pageRows.length === 1 ? 'row' : 'rows'}</span>
            ) : pageRows.length > 0 ? (
              <>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{pageOffset + 1}-{pageOffset + pageRows.length}</span>
                {' '}of{' '}
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{totalRows}</span>
              </>
            ) : <span>Page {currentPage}</span>}
            {!isRemote && !isMobile && totalRows !== data.length && (
              <span style={{ color: 'var(--text-muted)' }}>
                {' '}(filtered from {data.length})
              </span>
            )}
          </span>
          {availablePageSizes.length > 0 && (
            <Select aria-label="Rows per page" size="xs" value={String(rowsPerPage)}
              options={availablePageSizes.map(size => ({ value: String(size), label: `${size} per page` }))}
              onValueChange={changePageSize} />
          )}
          </div>

          {(currentPage > 1 || canGoNext) && (
            <nav aria-label="Table pagination" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Button variant="ghost"
                type="button"
                aria-label="Previous page"
                icon={<ChevronLeft16Regular data-forge-table-directional="" />}
                onClick={() => { if (currentPage > 1) goToPage(currentPage - 1) }}
                aria-disabled={isRemote && currentPage === 1 ? true : undefined}
                disabled={!isRemote && currentPage === 1}
                size="icon-sm"
              />

              {!isMobile && totalPages !== undefined && (
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let page: number
                    if (totalPages <= 5) {
                      page = i + 1
                    } else if (currentPage <= 3) {
                      page = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i
                    } else {
                      page = currentPage - 2 + i
                    }

                    const isActive = currentPage === page

                    return (
                      <button
                        type="button"
                        key={page}
                        aria-label={`Page ${page}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => { if (!isActive) goToPage(page) }}
                        className={isActive ? undefined : 'interactive-row'}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          backgroundColor: isActive ? 'var(--bg-active)' : 'transparent',
                          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                          fontSize: '0.8125rem',
                          fontWeight: isActive ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {page}
                      </button>
                    )
                  })}
                </div>
              )}

              {isMobile && totalPages !== undefined && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', padding: '0 0.5rem' }}>
                  {currentPage}/{totalPages}
                </span>
              )}

              <Button variant="ghost"
                type="button"
                aria-label="Next page"
                icon={<ChevronRight16Regular data-forge-table-directional="" />}
                onClick={() => { if (canGoNext) goToPage(currentPage + 1) }}
                aria-disabled={isRemote && !canGoNext ? true : undefined}
                disabled={!isRemote && !canGoNext}
                size="icon-sm"
              />
            </nav>
          )}
          </div>
        </div>
      )}
    </div>
  )
}

// SIMPLE TABLE (for basic static tables)
export interface SimpleTableProps {
  headers: string[]
  rows: ReactNode[][]
  /** Optional summary cells in column order. */
  footer?: ReactNode[]
  /** Logical alignment for each column, including its heading and footer. */
  columnAlign?: readonly ('start' | 'center' | 'end')[]
  caption?: string
  'aria-label'?: string
  getRowKey?: (row: ReactNode[], index: number) => string | number
  compact?: boolean
  className?: string
  style?: React.CSSProperties
}

const TableFromRows = forwardRef<HTMLTableElement, SimpleTableProps>(function TableFromRows({
  headers, rows, footer, columnAlign, caption, 'aria-label': ariaLabel, getRowKey, compact = false, className, style
}, ref) {
  function cells(row: ReactNode[]) {
    return row.map((cell, index) => (
      <TableCell key={index} style={{ textAlign: columnAlign?.[index] }}>{cell}</TableCell>
    ))
  }

  return (
    <div className={className} data-forge-simple-table="" data-compact={compact || undefined} style={style}>
      <TableScrollRegion label={`Scroll ${ariaLabel ?? caption ?? 'table'} horizontally`}>
        <table data-slot="table" data-forge-part="table" aria-label={ariaLabel} ref={ref}>
          {caption && <TableCaption>{caption}</TableCaption>}
          <TableHeader>
            <TableRow>{headers.map((header, index) => (
              <TableHead key={index} scope="col" style={{ textAlign: columnAlign?.[index] }}>{header}</TableHead>
            ))}</TableRow>
          </TableHeader>
          <TableBody>{rows.map((row, index) => (
            <TableRow key={getRowKey?.(row, index) ?? index}>{cells(row)}</TableRow>
          ))}</TableBody>
          {footer && footer.length > 0 && <TableFooter><TableRow>{cells(footer)}</TableRow></TableFooter>}
        </table>
      </TableScrollRegion>
    </div>
  )
})
