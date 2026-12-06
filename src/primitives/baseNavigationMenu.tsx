import { forwardRef, type ComponentPropsWithoutRef, type ForwardedRef, type ReactElement } from 'react'
import { ChevronDown16Regular } from '@fluentui/react-icons'
import { NavigationMenu as N } from '@base-ui/react/navigation-menu'
import { styledPart } from './styledPart'
import '../styles/navigation-menu.css'

export interface NavigationMenuProps<Value = unknown> extends N.Root.Props<Value> {
  align?: N.Positioner.Props['align']
}

export const NavigationMenuPositioner = forwardRef<HTMLDivElement, N.Positioner.Props>(function NavigationMenuPositioner({ side = 'bottom', sideOffset = 8, align = 'start', alignOffset = 0, ...props }, ref) {
  return <N.Portal><N.Positioner ref={ref} data-slot="navigation-menu-positioner" side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} {...props}>
    <N.Popup data-slot="navigation-menu-popup"><N.Viewport /></N.Popup>
  </N.Positioner></N.Portal>
})

function Root<Value>({ children, align = 'start', ...props }: NavigationMenuProps<Value>, ref: ForwardedRef<HTMLElement>) {
  return <N.Root<Value> {...props} ref={ref} data-slot="navigation-menu">{children}<NavigationMenuPositioner align={align} /></N.Root>
}
export const NavigationMenu = forwardRef(Root) as <Value = unknown>(props: NavigationMenuProps<Value>) => ReactElement
export const NavigationMenuList: typeof N.List = styledPart(N.List, 'navigation-menu-list', {}, { 'data-slot': 'navigation-menu-list' })
export const NavigationMenuItem: typeof N.Item = styledPart(N.Item, 'navigation-menu-item', {}, { 'data-slot': 'navigation-menu-item' })
export const NavigationMenuContent: typeof N.Content = styledPart(N.Content, 'navigation-menu-content', {}, { 'data-slot': 'navigation-menu-content' })
export const NavigationMenuLink: typeof N.Link = styledPart(N.Link, 'navigation-menu-link', {}, { 'data-slot': 'navigation-menu-link' })
export const NavigationMenuIndicator: typeof N.Icon = styledPart(N.Icon, 'navigation-menu-indicator', {}, { 'data-slot': 'navigation-menu-indicator' })

export const NavigationMenuTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof N.Trigger>>(function NavigationMenuTrigger({ children, ...props }, ref) {
  return <N.Trigger {...props} ref={ref} data-slot="navigation-menu-trigger">{children}<ChevronDown16Regular aria-hidden="true" /></N.Trigger>
})

export { navigationMenuTriggerStyle } from '../components/navigationMenuAppearance'
