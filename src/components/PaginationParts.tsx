import { forwardRef, type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type PropsWithoutRef, type RefAttributes } from 'react'
import { ChevronLeft16Regular, ChevronRight16Regular, MoreHorizontal16Regular } from '@fluentui/react-icons'
import type { ButtonSize } from './Button'
import '../styles/pagination.css'

export const PaginationRoot = forwardRef<HTMLElement, ComponentPropsWithoutRef<'nav'>>(function PaginationRoot(props, ref) {
  return <nav aria-label="pagination" {...props} ref={ref} data-slot="pagination" />
})
export const PaginationContent = forwardRef<HTMLUListElement, ComponentPropsWithoutRef<'ul'>>(function PaginationContent(props, ref) {
  return <ul {...props} ref={ref} data-slot="pagination-content" />
})
export const PaginationItem = forwardRef<HTMLLIElement, ComponentPropsWithoutRef<'li'>>(function PaginationItem(props, ref) {
  return <li {...props} ref={ref} data-slot="pagination-item" />
})
export const PaginationEllipsis = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>>(function PaginationEllipsis({ children = <MoreHorizontal16Regular />, ...props }, ref) {
  return <span aria-hidden="true" {...props} ref={ref} data-slot="pagination-ellipsis">{children}</span>
})
export interface PaginationLinkAppearance { isActive?: boolean; size?: ButtonSize | null }
export interface PaginationLinkProps extends ComponentPropsWithoutRef<'a'>, PaginationLinkAppearance {}

export function paginationLinkAttributes({ isActive, size = 'icon' }: PaginationLinkAppearance) {
  return { 'aria-current': isActive ? 'page' as const : undefined, 'data-slot': 'pagination-link', 'data-size': size, 'data-active': Boolean(isActive) }
}
export const PaginationLink = forwardRef<HTMLAnchorElement, PaginationLinkProps>(function PaginationLink({ isActive, size, ...props }, ref) {
  return <a {...paginationLinkAttributes({ isActive, size })} {...props} ref={ref} />
})

type AnchorComponent<P> = ForwardRefExoticComponent<PropsWithoutRef<P> & RefAttributes<HTMLAnchorElement>>

export function paginationDirectionLinks<P extends PaginationLinkAppearance>(Link: AnchorComponent<P>) {
  function makeLink(previous: boolean) {
    return forwardRef<HTMLAnchorElement, P & { text?: string }>(function PaginationDirectionLink(props, ref) {
      const { text = previous ? 'Previous' : 'Next', ...linkProps } = props
      return <Link aria-label={previous ? 'Go to previous page' : 'Go to next page'} size="default" {...linkProps as PropsWithoutRef<P>} ref={ref}>
        {previous && <ChevronLeft16Regular data-pagination-arrow="" aria-hidden="true" />}
        {text && <span data-pagination-label="">{text}</span>}
        {!previous && <ChevronRight16Regular data-pagination-arrow="" aria-hidden="true" />}
      </Link>
    })
  }
  return { PaginationPrevious: makeLink(true), PaginationNext: makeLink(false) }
}
export const { PaginationPrevious, PaginationNext } = paginationDirectionLinks<PaginationLinkProps>(PaginationLink)
