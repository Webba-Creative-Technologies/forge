import { PaginationContent, PaginationEllipsis, PaginationItem, PaginationRoot } from './PaginationParts'
import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react'
import { ChevronLeft20Regular, ChevronRight20Regular } from '@fluentui/react-icons'
import { Button, type ButtonSize } from './Button'
import { Select } from './Input'

// PAGINATION
interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  siblingCount?: number
  showFirstLast?: boolean
  size?: 'sm' | 'md' | 'lg'
}

function PageButton({ page, isActive, size, onClick }: {
  page: number
  isActive: boolean
  size: ButtonSize
  onClick: () => void
}) {
  return <Button type="button" variant={isActive ? 'secondary' : 'ghost'} size={size}
    aria-label={`Page ${page}`} aria-current={isActive ? 'page' : undefined} onClick={onClick}>{page}</Button>
}

function NavButton({ direction, disabled, size, onClick }: {
  direction: 'prev' | 'next'
  disabled: boolean
  size: ButtonSize
  onClick: () => void
}) {
  return <Button type="button" variant="ghost" size={size}
    aria-label={direction === 'prev' ? 'Previous page' : 'Next page'}
    onClick={onClick} disabled={disabled}>
    {direction === 'prev' ? <ChevronLeft20Regular aria-hidden="true" /> : <ChevronRight20Regular aria-hidden="true" />}
  </Button>
}

export const Pagination = forwardRef<HTMLElement, PaginationProps | ComponentPropsWithoutRef<'nav'>>(function Pagination(props, ref) {
  if ('currentPage' in props) return <NumberedPagination {...props} navRef={ref} />
  return <PaginationRoot {...props} ref={ref} />
})

function NumberedPagination({
  navRef,
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  showFirstLast = true,
  size = 'md'
}: PaginationProps & { navRef: React.Ref<HTMLElement> }) {
  const buttonSize: ButtonSize = size === 'sm' ? 'icon-sm' : size === 'lg' ? 'icon-lg' : 'icon'

  const left = Math.max(1, currentPage - siblingCount)
  const right = Math.min(totalPages, currentPage + siblingCount)
  const pageNumbers: (number | 'ellipsis')[] = []
  if (showFirstLast && left > 1) pageNumbers.push(1)
  if (left > (showFirstLast ? 2 : 1)) pageNumbers.push('ellipsis')
  for (let page = left; page <= right; page++) pageNumbers.push(page)
  if (right < totalPages - (showFirstLast ? 1 : 0)) pageNumbers.push('ellipsis')
  if (showFirstLast && right < totalPages) pageNumbers.push(totalPages)

  if (totalPages <= 1) return null

  return (
    <PaginationRoot ref={navRef} aria-label="Pagination"><PaginationContent>
      <PaginationItem><NavButton direction="prev" disabled={currentPage <= 1} size={buttonSize} onClick={() => onPageChange(currentPage - 1)} /></PaginationItem>

      {pageNumbers.map((page, index) =>
        page === 'ellipsis' ? (
          <PaginationItem key={`ellipsis-${index}`}><PaginationEllipsis /></PaginationItem>
        ) : (
          <PaginationItem key={page}><PageButton page={page} isActive={page === currentPage} size={buttonSize} onClick={() => onPageChange(page)} /></PaginationItem>
        )
      )}

      <PaginationItem><NavButton direction="next" disabled={currentPage >= totalPages} size={buttonSize} onClick={() => onPageChange(currentPage + 1)} /></PaginationItem>
    </PaginationContent></PaginationRoot>
  )
}

// TABLE PAGINATION
interface TablePaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  onPageChange: (page: number) => void
  onItemsPerPageChange?: (count: number) => void
  itemsPerPageOptions?: number[]
}

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 25, 50, 100]
}: TablePaginationProps) {
  const pageSizeId = useId()
  const startItem = totalItems > 0 ? Math.min((currentPage - 1) * itemsPerPage + 1, totalItems) : 0
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.75rem 0',
      flexWrap: 'wrap',
      gap: '1rem'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        {onItemsPerPageChange && (
          <>
            <label htmlFor={pageSizeId} style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Items per page
            </label>
            <Select id={pageSizeId} size="xs" value={String(itemsPerPage)} style={{ width: 'auto', minWidth: '3.5rem' }}
              options={itemsPerPageOptions.map(String)} onValueChange={value => onItemsPerPageChange(Number(value))} />
          </>
        )}
        <span role="status" style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          {startItem}-{endItem} of {totalItems}
        </span>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        size="sm"
      />
    </div>
  )
}
