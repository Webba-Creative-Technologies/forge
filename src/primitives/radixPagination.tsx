import { forwardRef } from 'react'
import { Slot } from 'radix-ui'
import { paginationDirectionLinks, paginationLinkAttributes, type PaginationLinkProps } from '../components/PaginationParts'

export const PaginationLink = forwardRef<HTMLAnchorElement, PaginationLinkProps>(function PaginationLink({ isActive, size, ...props }, ref) {
  return <Slot.Root {...paginationLinkAttributes({ isActive, size })} ref={ref}><a {...props} /></Slot.Root>
})
export const { PaginationPrevious, PaginationNext } = paginationDirectionLinks<PaginationLinkProps>(PaginationLink)
