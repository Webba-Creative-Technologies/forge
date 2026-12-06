import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type ComponentPropsWithoutRef, type ComponentType, type CSSProperties, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { ChevronDown16Regular, ChevronRight16Regular, PanelLeft20Regular } from '@fluentui/react-icons'
import { useIsMobile } from '../hooks/useResponsive'
import { SidebarSections, type SidebarSectionsProps } from './Drawer'
import type { SidebarAccountMenuProps } from './SidebarAccountMenu'
import { SidebarChromeFooter, SidebarHeaderContent, SidebarSearch, SidebarTeamSwitcher, type SidebarSearchConfig, type SidebarTeamSwitcherConfig } from './SidebarChrome'
import { Button, type ButtonProps } from './Button'
import { InputControl } from './InputControl'
import { Skeleton } from './Skeleton'
import { SheetRoot, SheetContent, SheetTitle } from './Sheet'
import { Tooltip } from './Tooltip'
import { useForgePart, type ForgePartProps } from '../hooks/useForgePart'
import '../styles/sidebar.css'

interface SidebarContextValue {
  id: string
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  openMobile: boolean
  setOpenMobile: Dispatch<SetStateAction<boolean>>
  isMobile: boolean
  mobileWidth?: string
  toggleSidebar(): void
}
const Context = createContext<SidebarContextValue | null>(null)
export function useSidebarRail() {
  const sidebar = useContext(Context)
  return sidebar?.state === 'collapsed' && !sidebar.isMobile
}
export function useSidebar() {
  const value = useContext(Context)
  if (!value) throw new Error('useSidebar requires a SidebarProvider.')
  return value
}
export interface SidebarProviderProps extends ComponentPropsWithoutRef<'div'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Persist desktop changes in the sidebar_state cookie for seven days. */
  style?: SidebarStyle
  persist?: boolean
}
export const SidebarProvider = forwardRef<HTMLDivElement, SidebarProviderProps>(function SidebarProvider({open: controlled, defaultOpen = true, onOpenChange, persist = true, children, style, ...props}, ref) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const [openMobile, setOpenMobile] = useState(false)
  const open = controlled ?? uncontrolled
  const isMobile = useIsMobile()
  const id = useId()
  const wrapper = useRef<HTMLDivElement | null>(null)
  const attach = useCallback((node: HTMLDivElement | null) => {
    wrapper.current = node
    if (typeof ref === 'function') return ref(node)
    if (ref) ref.current = node
  }, [ref])
  const setOpen = useCallback<Dispatch<SetStateAction<boolean>>>(value => {
    const next = typeof value === 'function' ? value(open) : value
    if (controlled === undefined) setUncontrolled(next)
    onOpenChange?.(next)
    if (persist) document.cookie = 'sidebar_state=' + next + '; path=/; max-age=604800; SameSite=Lax'
  }, [controlled, open, onOpenChange, persist])
  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile(previous => !previous)
    else setOpen(previous => !previous)
  }, [isMobile, setOpen])
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key.toLowerCase() !== 'b' || !(event.metaKey || event.ctrlKey) || event.altKey) return
      if (event.repeat || event.shiftKey) return
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('input, textarea, [role="textbox"]') || (target instanceof HTMLElement && target.isContentEditable)) return
      // The mobile dialog is portaled outside its provider's DOM subtree.
      const owner = target?.closest('[data-sidebar-mobile]')?.querySelector('[data-sidebar-owner]')?.getAttribute('data-sidebar-owner')
      if (owner && owner !== id) return
      const nearest = owner ? wrapper.current : target?.closest('[data-forge-sidebar-provider]')
      const active = nearest || document.querySelector('[data-forge-sidebar-provider]')
      if (active !== wrapper.current) return
      event.preventDefault()
      toggleSidebar()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [id, toggleSidebar])
  const mobileWidth = style?.['--sidebar-width-mobile']
  const value = useMemo<SidebarContextValue>(() => ({id,state: open ? 'expanded' : 'collapsed',open,setOpen,openMobile,setOpenMobile,isMobile,toggleSidebar,mobileWidth}),
    [id,open,setOpen,openMobile,isMobile,toggleSidebar,mobileWidth])
  return <Context.Provider value={value}><div {...props} ref={attach} style={style} data-forge-sidebar-provider="" data-slot="sidebar-wrapper">{children}</div></Context.Provider>
})

export interface SidebarProps extends ComponentPropsWithoutRef<'div'> {
  headerContent?: ReactNode
  footerContent?: ReactNode
  account?: SidebarAccountMenuProps
  search?: SidebarSearchConfig
  teamSwitcher?: SidebarTeamSwitcherConfig
  /** @default 'left' */
  side?: 'left' | 'right'
  /** @default 'sidebar' */
  variant?: 'sidebar' | 'floating' | 'inset'
  /** Composed sidebars default to offcanvas. With sections, the boolean collapse toggle defaults to false. */
  collapsible?: 'offcanvas' | 'icon' | 'none'
}
export interface SidebarMobileProps {open: boolean; onOpenChange(open: boolean): void; side: 'left' | 'right'; dir?: string; width?: string; label: string; children: ReactNode}
function MobilePanel({open,onOpenChange,side,dir,label,width,children}: SidebarMobileProps) {
  return <SheetRoot open={open} onOpenChange={onOpenChange}><SheetContent side={side} dir={dir} style={{width}} data-sidebar-mobile="">
    <SheetTitle className="forge-sidebar-sr">{label}</SheetTitle>{children}</SheetContent></SheetRoot>
}
export const SidebarSurface = forwardRef<HTMLDivElement, SidebarProps & {mobilePanel?: ComponentType<SidebarMobileProps>}>(function SidebarSurface({mobilePanel: Panel = MobilePanel, side = 'left', variant = 'sidebar', collapsible = 'offcanvas', children, teamSwitcher, search, account, headerContent, footerContent, ...props}, ref) {
  const {id, open, isMobile, openMobile, setOpenMobile, mobileWidth} = useSidebar()
  const compact = !open && !isMobile && collapsible === 'icon'
  const contents = <>
    {(teamSwitcher || search || (!compact && headerContent != null)) && <SidebarHeader>
      {teamSwitcher && <SidebarTeamSwitcher config={teamSwitcher} compact={compact} />}
      <SidebarHeaderContent compact={compact}>{headerContent}</SidebarHeaderContent>
      {search && <SidebarSearch config={search} compact={compact} />}
    </SidebarHeader>}
    {children}
    <SidebarChromeFooter account={account} compact={compact}>{footerContent}</SidebarChromeFooter>
  </>
  if (isMobile && collapsible !== 'none') return <Panel open={openMobile} onOpenChange={setOpenMobile} side={side} dir={props.dir} width={mobileWidth} label={props['aria-label'] ?? 'Sidebar'}>
    <div {...props} ref={ref} id={props.id ?? id} data-slot="sidebar" data-mobile="true" data-sidebar-owner={id} data-variant={variant}>{contents}</div></Panel>
  const collapsed = !open && collapsible !== 'none'
  return <div {...props} ref={ref} id={props.id ?? id} aria-hidden={collapsed && collapsible === 'offcanvas' || undefined}
    data-slot="sidebar" data-side={side} data-state={collapsed ? 'collapsed' : 'expanded'} data-collapsible={collapsed ? collapsible : ''} data-variant={variant}>{contents}</div>
})
/** Supply sections for configured navigation, or compose sidebar parts inside SidebarProvider. */
export const Sidebar = forwardRef<HTMLDivElement, SidebarProps | SidebarSectionsProps>(function Sidebar(props, ref) {
  if ('sections' in props) return <SidebarSections {...props} ref={ref} />
  return <SidebarSurface {...props} ref={ref} />
})

export const SidebarTrigger = forwardRef<HTMLButtonElement, Omit<ButtonProps,'children'> & {children?: ReactNode}>(function SidebarTrigger({onClick, children, ...props},ref) {
  const {id,toggleSidebar,isMobile,openMobile,open} = useSidebar()
  return <Button variant="ghost" size="icon-sm" type="button" aria-label="Toggle Sidebar" aria-expanded={isMobile ? openMobile : open}
    aria-controls={id} {...props} ref={ref} data-slot="sidebar-trigger" onClick={event => {onClick?.(event); if (!event.defaultPrevented) toggleSidebar()}}>
    {children ?? <PanelLeft20Regular aria-hidden="true" />}</Button>
})
export const SidebarRail = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(function SidebarRail({onClick,...props},ref) {
  const {toggleSidebar} = useSidebar()
  return <button type="button" tabIndex={-1} title="Toggle Sidebar" aria-label="Toggle sidebar rail" {...props} ref={ref} data-slot="sidebar-rail"
    onClick={event => {onClick?.(event); if (!event.defaultPrevented) toggleSidebar()}} />
})
export const SidebarInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof InputControl>>(function SidebarInput(props,ref) {
  return <InputControl {...props} ref={ref} data-slot="sidebar-input" />
})
export const SidebarMenuSkeleton = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'> & {showIcon?: boolean}>(function SidebarMenuSkeleton({showIcon, ...props}, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-menu-skeleton">{showIcon && <Skeleton variant="rounded" width={16} height={16} />}<Skeleton width="65%" height={12} /></div>
})
export type SidebarMenuButtonProps = ForgePartProps<'button'> & {
  isActive?: boolean; size?: 'sm' | 'default' | 'lg' | null; variant?: 'default' | 'outline' | null; tooltip?: ReactNode | {children: ReactNode}
}
export const SidebarMenuButton = forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(function SidebarMenuButton({isActive = false, size = 'default', variant = 'default', tooltip, render, ...props}, ref) {
  const button = useForgePart('button', render, {type:'button','aria-current':isActive ? 'page' : undefined,...props,ref,...{'data-slot':'sidebar-menu-button','data-active':isActive,'data-size':size,'data-variant':variant}})
  return <SidebarButtonTooltip tooltip={tooltip}>{button}</SidebarButtonTooltip>
})
export function SidebarButtonTooltip({tooltip, children}: {tooltip?: SidebarMenuButtonProps['tooltip']; children: ReactNode}) {
  const inRail = useSidebarRail()
  const content = tooltip && typeof tooltip === 'object' && 'children' in tooltip ? tooltip.children : tooltip as ReactNode
  return content && inRail ? <Tooltip content={content} position="right">{children}</Tooltip> : children
}
export interface SidebarMenuActionProps extends ComponentPropsWithoutRef<'button'> { showOnHover?: boolean }
export const SidebarMenuAction = forwardRef<HTMLButtonElement,SidebarMenuActionProps>(function SidebarMenuAction({showOnHover=false,...props},ref) {
  return <button type="button" {...props} ref={ref} data-slot="sidebar-menu-action" data-hover-only={showOnHover || undefined} />
})

export type SidebarStyle = CSSProperties & {'--sidebar-width'?: string; '--sidebar-width-icon'?: string; '--sidebar-width-mobile'?: string}

export const SidebarInset = forwardRef<HTMLElement, ComponentPropsWithoutRef<'main'>>(function SidebarInset(props, ref) {
  return <main {...props} ref={ref} data-slot="sidebar-inset" />
})

export const SidebarHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-header" />
})

export const SidebarFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarFooter(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-footer" />
})

export const SidebarContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarContent(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-content" />
})

export const SidebarGroup = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarGroup(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-group" />
})

export const SidebarGroupLabel = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarGroupLabel(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-group-label" />
})

export const SidebarGroupContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function SidebarGroupContent(props, ref) {
  return <div {...props} ref={ref} data-slot="sidebar-group-content" />
})

export const SidebarGroupAction = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(function SidebarGroupAction(props, ref) {
  return <button type="button" {...props} ref={ref} data-slot="sidebar-group-action" />
})

export interface SidebarCollapsibleGroupProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
  label: string
  icon?: ReactNode
  /** A separate trailing control, typically SidebarGroupAction. */
  action?: ReactNode
  open?: boolean
  /** @default true */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Keep the menu indentation and optionally hide its guide. @default true */
  showLine?: boolean
}

type GroupTriggerProps = {
  children: ReactNode
  'aria-label': string
  'aria-controls': string
  'aria-expanded': boolean
  onClick(): void
}

export function createSidebarCollapsibleGroup(renderTrigger: (props: GroupTriggerProps) => ReactNode) {
  return forwardRef<HTMLDivElement, SidebarCollapsibleGroupProps>(function SidebarCollapsibleGroup({
    label, icon, action, open: controlled, defaultOpen = true, onOpenChange, showLine = true, children, ...props
  }, ref) {
    const [uncontrolled, setOpen] = useState(defaultOpen)
    const open = controlled ?? uncontrolled
    const id = useId()
    const sidebar = useContext(Context)
    const compact = sidebar?.state === 'collapsed' && !sidebar.isMobile
    const toggle = () => {
      const next = compact || !open
      if (compact) sidebar.setOpen(true)
      if (open === next) return
      if (controlled === undefined) setOpen(next)
      onOpenChange?.(next)
    }
    return <SidebarGroup {...props} ref={ref}>
      <div data-slot="sidebar-group-header">
        {renderTrigger({
          'aria-label': label, 'aria-controls': id, 'aria-expanded': open, onClick: toggle,
          children: <>{icon}{!compact && <span>{label}</span>}
            {(!compact || !icon) && <span aria-hidden="true" data-slot="sidebar-group-chevron">{open ? <ChevronDown16Regular /> : <ChevronRight16Regular />}</span>}
          </>,
        })}
        {action}
      </div>
      <SidebarGroupContent id={id} hidden={!open} data-sidebar-group-menu="" data-show-line={showLine}>{children}</SidebarGroupContent>
    </SidebarGroup>
  })
}

export const SidebarCollapsibleGroup = createSidebarCollapsibleGroup(props => <SidebarMenuButton {...props} />)

export const SidebarMenu = forwardRef<HTMLUListElement, ComponentPropsWithoutRef<'ul'>>(function SidebarMenu(props, ref) {
  return <ul {...props} ref={ref} data-slot="sidebar-menu" />
})

export const SidebarMenuItem = forwardRef<HTMLLIElement, ComponentPropsWithoutRef<'li'>>(function SidebarMenuItem(props, ref) {
  return <li {...props} ref={ref} data-slot="sidebar-menu-item" />
})

export interface SidebarMenuSubProps extends ComponentPropsWithoutRef<'ul'> {
  /** Display the indentation line beside the submenu. @default true */
  showLine?: boolean
}
export const SidebarMenuSub = forwardRef<HTMLUListElement, SidebarMenuSubProps>(function SidebarMenuSub({ showLine = true, ...props }, ref) {
  return <ul {...props} ref={ref} data-slot="sidebar-menu-sub" data-show-line={showLine} />
})

export const SidebarMenuSubItem = forwardRef<HTMLLIElement, ComponentPropsWithoutRef<'li'>>(function SidebarMenuSubItem(props, ref) {
  return <li {...props} ref={ref} data-slot="sidebar-menu-sub-item" />
})

export const SidebarMenuBadge = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>>(function SidebarMenuBadge(props, ref) {
  return <span {...props} ref={ref} data-slot="sidebar-menu-badge" data-sidebar-count="" />
})

export const SidebarSeparator = forwardRef<HTMLHRElement, ComponentPropsWithoutRef<'hr'>>(function SidebarSeparator(props, ref) {
  return <hr {...props} ref={ref} data-slot="sidebar-separator" />
})

export type SidebarMenuSubButtonProps = ForgePartProps<'a'> & {isActive?: boolean; size?: 'sm' | 'md'}
export const SidebarMenuSubButton = forwardRef<HTMLAnchorElement,SidebarMenuSubButtonProps>(function SidebarMenuSubButton({isActive=false, size = 'md', render, ...props}, ref) {
  return useForgePart('a', render, {...props,ref,'aria-current': isActive ? 'page' : undefined, ...{'data-slot':'sidebar-menu-sub-button','data-active':isActive,'data-size':size}})
})
