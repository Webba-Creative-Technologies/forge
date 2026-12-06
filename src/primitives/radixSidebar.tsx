import { SidebarSections, type SidebarSectionsProps } from '../components/Drawer'
import { Separator } from './radixSeparator'
import { Button } from './radixButton'
import { PanelLeft20Regular } from '@fluentui/react-icons'
import { createSidebarCollapsibleGroup, SidebarButtonTooltip, SidebarSurface, useSidebar, type SidebarMenuButtonProps as NativeMenuProps, type SidebarMobileProps, type SidebarProps } from '../components/Sidebar'
import { Sheet, SheetContent, SheetTitle } from './radixSheet'
import { forwardRef, useRef, type ComponentPropsWithoutRef, type Ref } from 'react'
import { Slot } from 'radix-ui'
export { SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubItem, SidebarProvider, SidebarRail, useSidebar } from '../components/Sidebar'
export type { SidebarProps, SidebarProviderProps, SidebarStyle } from '../components/Sidebar'
function Mobile({open,onOpenChange,side,dir,label,width,children}: SidebarMobileProps) {
  const opener = useRef<HTMLElement | null>(null)
  return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent side={side} dir={dir} style={{width}} data-sidebar-mobile=""
    onOpenAutoFocus={() => {opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null}}
    onCloseAutoFocus={event => {
      if (opener.current?.isConnected) {event.preventDefault(); opener.current.focus({preventScroll:true})}
    }}>
    <SheetTitle className="forge-sidebar-sr">{label}</SheetTitle>{children}</SheetContent></Sheet>
}
export const Sidebar = forwardRef<HTMLDivElement, SidebarProps | SidebarSectionsProps>(function Sidebar(props, ref) {
  if ('sections' in props) return <SidebarSections {...props} ref={ref} />
  return <SidebarSurface {...props} ref={ref} mobilePanel={Mobile} /> })

export type SidebarMenuButtonProps = Omit<NativeMenuProps,'render'> & {asChild?:boolean}
export const SidebarMenuButton = forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(function SidebarMenuButton({asChild,isActive=false,size='default',variant='default',tooltip,...props},ref) {
  const Element = asChild ? Slot.Root : 'button'
  return <SidebarButtonTooltip tooltip={tooltip}><Element aria-current={isActive ? 'page' : undefined} {...(!asChild && {type:'button' as const})} {...props} ref={ref}
    data-slot="sidebar-menu-button" data-active={isActive} data-variant={variant} data-size={size}/></SidebarButtonTooltip>
})
export const SidebarMenuSubButton = forwardRef<HTMLAnchorElement,ComponentPropsWithoutRef<'a'> & {asChild?:boolean;size?:'sm'|'md';isActive?:boolean}>(function SidebarMenuSubButton({asChild,size='md',isActive=false,...props},ref) {
  const Element = asChild ? Slot.Root : 'a'
  return <Element {...props} ref={ref} data-slot="sidebar-menu-sub-button" data-size={size} data-active={isActive} aria-current={isActive?'page':undefined}/>
})
export const SidebarGroupLabel = forwardRef<HTMLDivElement,ComponentPropsWithoutRef<'div'> & {asChild?:boolean}>(function SidebarGroupLabel({asChild,...props},ref) {
  const Element = asChild ? Slot.Root : 'div'
  return <Element {...props} ref={ref} data-slot="sidebar-group-label"/>
})
export const SidebarGroupAction = forwardRef<HTMLButtonElement,ComponentPropsWithoutRef<'button'> & {asChild?:boolean}>(function SidebarGroupAction({asChild,...props},ref) {
  const Element = asChild ? Slot.Root : 'button'
  return <Element {...(!asChild && {type:'button' as const})} {...props} ref={ref} data-slot="sidebar-group-action"/>
})
export const SidebarMenuAction = forwardRef<HTMLButtonElement,ComponentPropsWithoutRef<'button'> & {asChild?:boolean;showOnHover?:boolean}>(function SidebarMenuAction({asChild,showOnHover=false,...props},ref) {
  const Element = asChild ? Slot.Root : 'button'
  return <Element {...(!asChild && {type:'button' as const})} {...props} ref={ref} data-slot="sidebar-menu-action" data-hover-only={showOnHover}/>
})

export const SidebarTrigger = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Button>>(function SidebarTrigger({onClick, children, ...props},ref) {
  const {id, toggleSidebar, isMobile, openMobile, open} = useSidebar()
  return <Button type="button" variant="ghost" size="icon-sm" aria-label="Toggle Sidebar" aria-controls={id}
    aria-expanded={isMobile ? openMobile : open} {...props} ref={ref} data-slot="sidebar-trigger"
    onClick={event => {onClick?.(event); if (!event.defaultPrevented) toggleSidebar()}}>
    {children ?? <PanelLeft20Regular aria-hidden="true" />}</Button>
})

export const SidebarSeparator = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Separator>>(function SidebarSeparator({asChild, children, ...props}, ref) {
  return <Separator {...props} asChild ref={ref as Ref<HTMLDivElement>} data-slot="sidebar-separator">
    {asChild ? children : <hr />}</Separator>
})

export const SidebarCollapsibleGroup = createSidebarCollapsibleGroup(props => <SidebarMenuButton {...props} />)
export type { SidebarCollapsibleGroupProps } from '../components/Sidebar'
