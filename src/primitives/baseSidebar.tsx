import { SidebarSections, type SidebarSectionsProps } from '../components/Drawer'
import { Separator } from './baseuiSeparator'
import { Input } from './baseInput'
import { Button } from './baseButton'
import { PanelLeft20Regular } from '@fluentui/react-icons'
import { createSidebarCollapsibleGroup, SidebarButtonTooltip, SidebarSurface, useSidebar, type SidebarMenuButtonProps as NativeMenuProps, type SidebarMobileProps, type SidebarProps } from '../components/Sidebar'
import { Sheet, SheetContent, SheetTitle } from './baseSheet'
import { forwardRef, type ComponentPropsWithoutRef, type Ref } from 'react'
import { useRender } from '@base-ui/react/use-render'
export { SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubItem, SidebarProvider, SidebarRail, useSidebar } from '../components/Sidebar'
export type { SidebarProps, SidebarProviderProps, SidebarStyle } from '../components/Sidebar'
function Mobile({open,onOpenChange,side,dir,label,width,children}: SidebarMobileProps) {
  return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent side={side} dir={dir} style={{width}} data-sidebar-mobile="">
    <SheetTitle className="forge-sidebar-sr">{label}</SheetTitle>{children}</SheetContent></Sheet>
}
export const Sidebar = forwardRef<HTMLDivElement, SidebarProps | SidebarSectionsProps>(function Sidebar(props, ref) {
  if ('sections' in props) return <SidebarSections {...props} ref={ref} />
  return <SidebarSurface {...props} ref={ref} mobilePanel={Mobile} /> })

type Options = Pick<NativeMenuProps, 'isActive' | 'size' | 'variant' | 'tooltip'>
export type SidebarMenuButtonProps = useRender.ComponentProps<'button'> & Options
export const SidebarMenuButton = forwardRef<HTMLElement,SidebarMenuButtonProps>(function SidebarMenuButton({isActive=false,size='default',variant='default',tooltip,render,...props},ref) {
  const button = useRender({defaultTagName:'button',ref,render,props:{type:'button','aria-current':isActive ? 'page' : undefined,...props,...{'data-slot':'sidebar-menu-button','data-active':isActive,'data-size':size,'data-variant':variant}}})
  return <SidebarButtonTooltip tooltip={tooltip}>{button}</SidebarButtonTooltip>
})
export const SidebarMenuSubButton = forwardRef<HTMLElement,useRender.ComponentProps<'a'> & {isActive?: boolean;size?:'sm'|'md'}>(function SidebarMenuSubButton({isActive=false,size='md',render,...props},ref) {
  return useRender({defaultTagName:'a',ref,render,props:{...props,...{'data-slot':'sidebar-menu-sub-button','data-size':size,'data-active':isActive,'aria-current':isActive?'page':undefined}}})
})
export const SidebarGroupLabel = forwardRef<HTMLElement,useRender.ComponentProps<'div'>>(function SidebarGroupLabel({render,...props},ref) {
  return useRender({defaultTagName:'div',ref,render,props:{...props,...{'data-slot':'sidebar-group-label'}}})
})
export const SidebarGroupAction = forwardRef<HTMLElement,useRender.ComponentProps<'button'>>(function SidebarGroupAction({render,...props},ref) {
  return useRender({defaultTagName:'button',ref,render,props:{type:'button',...props,...{'data-slot':'sidebar-group-action'}}})
})
export const SidebarMenuAction = forwardRef<HTMLElement,useRender.ComponentProps<'button'> & {showOnHover?:boolean}>(function SidebarMenuAction({render,showOnHover=false,...props},ref) {
  return useRender({defaultTagName:'button',ref,render,props:{type:'button',...props,...{'data-slot':'sidebar-menu-action','data-hover-only':showOnHover}}})
})

export const SidebarTrigger = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Button>>(function SidebarTrigger({onClick, children, ...props},ref) {
  const {id, toggleSidebar, isMobile, openMobile, open} = useSidebar()
  return <Button type="button" variant="ghost" size="icon-sm" aria-label="Toggle Sidebar" aria-controls={id}
    aria-expanded={isMobile ? openMobile : open} {...props} ref={ref} data-slot="sidebar-trigger"
    onClick={event => {onClick?.(event); if (!event.defaultPrevented) toggleSidebar()}}>
    {children ?? <PanelLeft20Regular aria-hidden="true" />}</Button>
})

export const SidebarInput = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Input>>(function SidebarInput(props, ref) {
  return <Input {...props} ref={ref} data-slot="sidebar-input" />
})

export const SidebarSeparator = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof Separator>>(function SidebarSeparator(props, ref) {
  return <Separator render={<hr />} {...props} ref={ref as Ref<HTMLDivElement>} data-slot="sidebar-separator" />
})

export const SidebarCollapsibleGroup = createSidebarCollapsibleGroup(props => <SidebarMenuButton {...props} />)
export type { SidebarCollapsibleGroupProps } from '../components/Sidebar'
