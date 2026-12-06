import {
  Children, Fragment, forwardRef, type AnchorHTMLAttributes, type CSSProperties, type HTMLAttributes,
  type LiHTMLAttributes, type MouseEventHandler, type OlHTMLAttributes, type ReactElement, type ReactNode,
} from 'react'
import { ChevronRight16Regular, Home20Regular, MoreHorizontal20Regular } from '@fluentui/react-icons'
import { DropdownMenu } from './Dropdown'
import { Button } from './Button'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useForgePart } from '../hooks/useForgePart'
import '../styles/breadcrumb.css'

/** Data record for the item-driven Breadcrumbs API. */
export interface BreadcrumbItem {
  label: string
  href?: string
  onClick?: () => void
  icon?: ReactNode
}

export const Breadcrumb = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function Breadcrumb(props, ref) {
  return <nav aria-label="breadcrumb" {...props} ref={ref} data-slot="breadcrumb" />
})

export const breadcrumbListStyle: CSSProperties = {
  display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', listStyle: 'none',
  margin: 0, padding: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5,
}
export const breadcrumbItemStyle: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', minWidth: 0, gap: '0.375rem', overflowWrap: 'anywhere',
}

export const BreadcrumbList = forwardRef<HTMLOListElement, OlHTMLAttributes<HTMLOListElement>>(function BreadcrumbList({
  style, ...props
}, ref) {
  return <ol {...props} ref={ref} role="list" data-slot="breadcrumb-list" style={{ ...breadcrumbListStyle, ...style }} />
})

export const BreadcrumbItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(function BreadcrumbItem({
  style, ...props
}, ref) {
  return <li {...props} ref={ref} data-slot="breadcrumb-item" style={{ ...breadcrumbItemStyle, ...style }} />
})

export const BreadcrumbPage = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function BreadcrumbPage({
  style, ...props
}, ref) {
  return <span role="link" aria-disabled="true" aria-current="page" {...props} ref={ref} data-slot="breadcrumb-page"
    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: 'var(--text-primary)', ...style }} />
})

export const BreadcrumbSeparator = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(function BreadcrumbSeparator({
  children, style, ...props
}, ref) {
  return <li {...props} ref={ref} role="presentation" aria-hidden="true" data-slot="breadcrumb-separator"
    style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-muted)', flexShrink: 0, ...style }}>
    {children ?? <ChevronRight16Regular className="forge-breadcrumb-chevron" />}
  </li>
})

export const BreadcrumbEllipsis = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function BreadcrumbEllipsis({
  children, style, ...props
}, ref) {
  return <span role="presentation" {...props} ref={ref} data-slot="breadcrumb-ellipsis" aria-hidden="true"
    style={{ display: 'inline-flex', alignItems: 'center', ...style }}>{children ?? <MoreHorizontal20Regular />}</span>
})

interface BreadcrumbRouterProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  ref: (element: HTMLAnchorElement | null) => void
}

export interface BreadcrumbLinkProps extends Omit<AnchorHTMLAttributes<HTMLElement>, 'onClick'> {
  download?: string | boolean
  isActive?: boolean
  /** Apply link attributes and the forwarded ref to a single router link or anchor child. */
  asChild?: boolean
  onClick?: MouseEventHandler<HTMLElement>
  /** Render a router anchor and forward the supplied props, including its ref. */
  render?: (props: BreadcrumbRouterProps) => ReactElement
}

export const BreadcrumbLink = forwardRef<HTMLElement, BreadcrumbLinkProps>(function BreadcrumbLink({
  href, target, rel, download, onClick, children, asChild, isActive = false, render, className, style, ...dom
}, ref) {
  const { attach } = useForwardedElement(ref)
  const props = {
    ...dom, ...(onClick && { onClick }), ...(isActive && { 'aria-current': 'page' as const }),
    'data-slot': 'breadcrumb-link', className: ['forge-breadcrumb-link', className].filter(Boolean).join(' '), style,
  }
  const slotted = asChild && !render
  const anchor = {
    ...props, ...(href !== undefined && { href }), ...(target !== undefined && { target }),
    ...(rel !== undefined && { rel }), ...(download !== undefined && { download }), ref: attach,
    ...(!slotted && { children }),
  }
  const link = useForgePart('a', slotted ? Children.only(children) as ReactElement : undefined, anchor)
  if (render) return render(anchor)
  if (slotted || href !== undefined) return link
  if (onClick) return <button {...props} ref={attach} type="button">{children}</button>
  return <span {...props} ref={attach}>{children}</span>
})

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
  separator?: ReactNode
  showHome?: boolean
  homeHref?: string
  onHomeClick?: () => void
  /** Number of visible data items. Extra intermediate destinations go into a menu. */
  maxItems?: number
  size?: 'sm' | 'md' | 'lg'
  /** Accessible label of the home control. */
  homeLabel?: string
  /** Accessible label of the intermediate destinations menu. */
  overflowLabel?: string
}

const trailSizes = {
  sm: { fontSize: '0.75rem', gap: '0.375rem' },
  md: { fontSize: '0.8125rem', gap: '0.5rem' },
  lg: { fontSize: '0.875rem', gap: '0.625rem' },
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs({
  items, separator, showHome = false, homeHref = '/', onHomeClick, maxItems, size = 'md',
  homeLabel = 'Home', overflowLabel = 'More pages', ...dom
}, ref) {
  const limit = maxItems && maxItems > 0 ? Math.max(1, Math.floor(maxItems)) : items.length
  const hidden = limit > 1 && items.length > limit ? items.slice(1, items.length - limit + 1) : []
  const visible = limit === 1 ? items.slice(-1) : hidden.length ? [items[0], ...items.slice(1 + hidden.length)] : items
  const separatorElement = <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
  const homeStyle: CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28 }
  return (
    <Breadcrumb {...dom} ref={ref}>
      <BreadcrumbList style={trailSizes[size]}>
        {showHome && <BreadcrumbItem>
          <BreadcrumbLink href={homeHref || undefined} aria-label={homeLabel} style={homeStyle}
            onClick={onHomeClick ? event => {
              if (homeHref && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return
              event.preventDefault()
              onHomeClick()
            } : undefined}>
            <Home20Regular aria-hidden="true" />
          </BreadcrumbLink>
        </BreadcrumbItem>}
        {visible.map((item, index) => (
          <Fragment key={item.label + '-' + index}>
            {(index > 0 || showHome) && separatorElement}
            <BreadcrumbItem>
              {index === visible.length - 1 ? <BreadcrumbPage>
                {item.icon && <span aria-hidden="true">{item.icon}</span>}{item.label}
              </BreadcrumbPage> : <BreadcrumbLink href={item.href} onClick={item.onClick}>
                {item.icon && <span aria-hidden="true">{item.icon}</span>}{item.label}
              </BreadcrumbLink>}
            </BreadcrumbItem>
            {index === 0 && hidden.length > 0 && <>
              {separatorElement}
              <BreadcrumbItem>
                <DropdownMenu align="left" trigger={<Button type="button" variant="ghost" size="icon-xs" aria-label={overflowLabel} icon={<BreadcrumbEllipsis />} />}
                  items={hidden.map((entry, offset) => ({
                    id: String(offset), label: entry.label, icon: entry.icon, href: entry.href,
                    onClick: entry.onClick, disabled: !entry.href && !entry.onClick,
                  }))} />
              </BreadcrumbItem>
            </>}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
})

// PAGE BREADCRUMB (with page title integration)
interface PageBreadcrumbProps {
  items: BreadcrumbItem[]
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function PageBreadcrumb({
  items,
  title,
  subtitle,
  actions
}: PageBreadcrumbProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      marginBottom: '1.5rem'
    }}>
      {/* Breadcrumbs */}
      <Breadcrumbs items={items} size="sm" />

      {/* Title row */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '1rem'
      }}>
        <div>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            margin: 0,
            lineHeight: 1.2
          }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
              margin: '0.25rem 0 0'
            }}>
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexShrink: 0
          }}>
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
