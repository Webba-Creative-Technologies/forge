import { forwardRef } from 'react'
import { Link, type LinkProps } from 'react-aria-components/Link'
import { paginationDirectionLinks, paginationLinkAttributes, type PaginationLinkAppearance } from '../components/PaginationParts'

type Props = LinkProps & PaginationLinkAppearance
export const PaginationLink = forwardRef<HTMLAnchorElement, Props>(function PaginationLink({ isActive, size, ...props }, ref) {
  return <Link {...paginationLinkAttributes({ isActive, size })} {...props} ref={ref} />
})
export const { PaginationPrevious, PaginationNext } = paginationDirectionLinks<Props>(PaginationLink)
