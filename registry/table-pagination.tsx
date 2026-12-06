'use client'

import { TablePagination } from 'wss3-forge'

export interface TablePagerProps {
  page: number
  itemCount: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  sizes?: readonly number[]
}

export function TablePager({ page, itemCount, pageSize, onPageChange, onPageSizeChange, sizes = [10, 25, 50] }: TablePagerProps) {
  const totalItems = Number.isFinite(itemCount) ? Math.max(0, Math.floor(itemCount)) : 0
  const itemsPerPage = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 1
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
  const currentPage = Number.isFinite(page) ? Math.min(totalPages, Math.max(1, Math.floor(page))) : 1
  const validSizes = sizes.filter(size => Number.isSafeInteger(size) && size > 0)
  return <TablePagination currentPage={currentPage}
    totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage}
    itemsPerPageOptions={[...new Set([...validSizes, itemsPerPage])].sort((a, b) => a - b)}
    onPageChange={onPageChange} onItemsPerPageChange={count => {
      if (count === itemsPerPage) return
      onPageSizeChange(count)
      onPageChange(1)
    }} />
}
