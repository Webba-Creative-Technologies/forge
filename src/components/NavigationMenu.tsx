import { ChevronDown16Regular } from '@fluentui/react-icons'
import { useState, type ReactNode } from 'react'
import { HStack, VStack } from '../hooks/useResponsive'
import { Popover } from './Popover'
import { Link, Text } from './Typography'
import '../styles/navigation-menu.css'

export interface NavigationMenuLink {
  id: string
  label: string
  href: string
  description?: string
  current?: boolean
}

export interface NavigationMenuGroup {
  id: string
  label: string
  links: readonly NavigationMenuLink[]
}

export interface NavigationMenuProps {
  items: readonly (NavigationMenuLink | NavigationMenuGroup)[]
  label?: string
  /** Supply framework-specific routing and call close when the link is activated. */
  renderLink?: (item: NavigationMenuLink, close: () => void) => ReactNode
}

export function NavigationMenu({ items, label = 'Site navigation', renderLink }: NavigationMenuProps) {
  const [open, setOpen] = useState<string>()
  const close = () => setOpen(undefined)
  const content = (item: NavigationMenuLink, inPanel = false) => renderLink
    ? renderLink(item, close)
    : <Link variant="muted" size="sm" data-slot="navigation-menu-link" href={item.href}
        style={{ display: inPanel ? 'grid' : 'inline-flex', textDecoration: 'none', padding: inPanel ? '.5rem' : '.25rem .625rem', background: undefined }} aria-current={item.current ? 'page' : undefined} onClick={close}>
      {item.label}
      {inPanel && item.description && <Text size="sm" color="secondary">{item.description}</Text>}
    </Link>

  return (
    <nav aria-label={label} data-slot="navigation-menu">
      <HStack as="ul" data-slot="navigation-menu-list" gap="none" wrap style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {items.map(item => (
          <li key={item.id}>
            {'links' in item ? (
              <Popover
                ariaLabel={item.label}
                closeOnScroll={false}
                open={open === item.id}
                onOpenChange={next => setOpen(current => next ? item.id : current === item.id ? undefined : current)}
                trigger={<button type="button" data-slot="navigation-menu-trigger">{item.label}<ChevronDown16Regular aria-hidden="true" /></button>}
                content={
                  <VStack as="ul" data-slot="navigation-menu-content" gap="none" align="stretch" style={{ listStyle: 'none', margin: 0, padding: 0, minWidth: 'min(10rem, 100%)', maxWidth: 'min(22rem, 100%)' }}>
                    {item.links.map(link => <li key={link.id}>
                      {content(link, true)}
                      {renderLink && link.description && <Text size="sm" color="secondary">{link.description}</Text>}
                    </li>)}
                  </VStack>
                }
              />
            ) : content(item)}
          </li>
        ))}
      </HStack>
    </nav>
  )
}
