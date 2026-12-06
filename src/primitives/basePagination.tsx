import { forwardRef } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { paginationDirectionLinks, paginationLinkAttributes, type PaginationLinkAppearance } from '../components/PaginationParts'

type Props = useRender.ComponentProps<'a'> & PaginationLinkAppearance
export const PaginationLink = forwardRef<HTMLAnchorElement, Props>(function PaginationLink({ isActive, size, render, ...props }, ref) {
  return useRender({ defaultTagName: 'a', ref, render, props: { ...paginationLinkAttributes({ isActive, size }), ...props } })
})
export const { PaginationPrevious, PaginationNext } = paginationDirectionLinks<Props>(PaginationLink)
