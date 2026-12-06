import { Children, cloneElement, forwardRef, type ReactElement, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { ChevronDown16Regular } from '@fluentui/react-icons'
import { NavigationMenu as N } from 'radix-ui'
import { useHorizontalMenuBounds } from '../hooks/useContextSubmenuBounds'
import { styledPart } from './styledPart'
import '../styles/navigation-menu.css'

export interface NavigationMenuProps extends ComponentPropsWithoutRef<typeof N.Root> {
  viewport?: boolean
}

export const NavigationMenuViewport = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof N.Viewport>>(function NavigationMenuViewport(props, ref) {
  const attach = useHorizontalMenuBounds(ref, '[data-slot="navigation-menu-viewport-position"]')
  return <div data-slot="navigation-menu-viewport-position"><N.Viewport {...props} ref={attach} data-slot="navigation-menu-viewport" /></div>
})

export const NavigationMenu = forwardRef<HTMLElement, NavigationMenuProps>(function NavigationMenu({ children, viewport = true, asChild, ...props }, ref) {
  const panel = viewport && <NavigationMenuViewport />
  const child = asChild ? Children.only(children) as ReactElement<{ children?: ReactNode }> : undefined
  return <N.Root {...props} ref={ref} asChild={asChild} data-slot="navigation-menu" data-viewport={viewport}>
    {child ? cloneElement(child, {}, child.props.children, panel) : <>{children}{panel}</>}
  </N.Root>
})
export const NavigationMenuList: typeof N.List = styledPart(N.List, 'navigation-menu-list', {}, { 'data-slot': 'navigation-menu-list' })
export const NavigationMenuItem: typeof N.Item = styledPart(N.Item, 'navigation-menu-item', {}, { 'data-slot': 'navigation-menu-item' })
export const NavigationMenuContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof N.Content>>(function NavigationMenuContent(props, ref) {
  const attach = useHorizontalMenuBounds(ref, '[data-viewport="false"] [data-slot="navigation-menu-content"]')
  return <N.Content {...props} ref={attach} data-slot="navigation-menu-content" data-forge-part="navigation-menu-content" />
})
export const NavigationMenuLink: typeof N.Link = styledPart(N.Link, 'navigation-menu-link', {}, { 'data-slot': 'navigation-menu-link' })
export const NavigationMenuIndicator: typeof N.Indicator = styledPart(N.Indicator, 'navigation-menu-indicator', {}, { 'data-slot': 'navigation-menu-indicator' })

export const NavigationMenuTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof N.Trigger>>(function NavigationMenuTrigger({ children, ...props }, ref) {
  if (props.asChild) return <N.Trigger {...props} ref={ref} data-slot="navigation-menu-trigger">{children}</N.Trigger>
  return <N.Trigger {...props} ref={ref} data-slot="navigation-menu-trigger">{children}<ChevronDown16Regular aria-hidden="true" /></N.Trigger>
})

export { navigationMenuTriggerStyle } from '../components/navigationMenuAppearance'
