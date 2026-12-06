import { forwardRef } from 'react'
import { useRender } from '@base-ui/react/use-render'

type BreadcrumbLinkState = { slot: 'breadcrumb-link' }

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, useRender.ComponentProps<'a', BreadcrumbLinkState>>(function BreadcrumbLink(
  { render, className, ...props }, ref
) {
  return useRender({ defaultTagName: 'a', render, ref, state: { slot: 'breadcrumb-link' }, props: {
    ...props, className: ['forge-breadcrumb-link', className].filter(Boolean).join(' ')
  } })
})
