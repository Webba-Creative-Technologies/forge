import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Breadcrumb, Breadcrumbs, Link } from 'react-aria-components/Breadcrumbs'
import { ChevronRight16Regular } from '@fluentui/react-icons'
import { styledPart } from './styledPart'
import { breadcrumbItemStyle, breadcrumbListStyle } from '../components/Breadcrumbs'

export const BreadcrumbList: typeof Breadcrumbs = styledPart(Breadcrumbs, 'breadcrumb-list', breadcrumbListStyle, { 'data-slot': 'breadcrumb-list' })
const Item: typeof Breadcrumb = styledPart(Breadcrumb, 'breadcrumb-item', breadcrumbItemStyle, { 'data-slot': 'breadcrumb-item' })

export const BreadcrumbItem = forwardRef<HTMLLIElement, ComponentPropsWithoutRef<typeof Breadcrumb> & {
  /** Decorative separator after this item. Pass null to hide it. */
  separator?: ReactNode
  separatorClassName?: string
}>(
  function BreadcrumbItem({ children, separator = <ChevronRight16Regular className="forge-breadcrumb-chevron" />, separatorClassName, ...props }, ref) {
    return <Item {...props} ref={ref}>
      {state => <>
        {typeof children === 'function' ? children(state) : children}
        {!state.isCurrent && separator != null && separator !== false && <span role="presentation" aria-hidden="true" data-slot="breadcrumb-separator" className={separatorClassName}>
          {separator}
        </span>}
      </>}
    </Item>
  }
)

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<typeof Link>>(function BreadcrumbLink(
  { className, ...props }, ref
) {
  return <Link {...props} ref={ref} data-slot="breadcrumb-link"
    className={state => ['forge-breadcrumb-link', typeof className === 'function' ? className(state) : className].filter(Boolean).join(' ')} />
})
