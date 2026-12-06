import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Slot } from 'radix-ui'

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<'a'> & { asChild?: boolean }>(
  function BreadcrumbLink({ asChild, className, ...props }, ref) {
    const Link = asChild ? Slot.Root : 'a'
    return <Link {...props} ref={ref} data-slot="breadcrumb-link"
      className={['forge-breadcrumb-link', className].filter(Boolean).join(' ')} />
  }
)
