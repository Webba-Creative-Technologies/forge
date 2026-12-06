import { SidebarSections, type SidebarSectionsProps } from '../components/Drawer'
import { Separator } from './reactariaSeparator'
import { Input } from './ariaInput'
import { PanelLeft20Regular } from '@fluentui/react-icons'
import { Button as StyledButton } from './ariaButton'
import { splitButtonAppearance } from './buttonAppearance'
import { createSidebarCollapsibleGroup, SidebarButtonTooltip, SidebarSurface, useSidebar, type SidebarMenuButtonProps as NativeMenuProps, type SidebarMobileProps, type SidebarProps } from '../components/Sidebar'
import { Sheet, SheetTitle } from './ariaSheet'
import { createElement, forwardRef, type ElementType, type HTMLAttributes, type ReactElement, type ComponentPropsWithoutRef } from 'react'
import { Button, Link, type ButtonProps, type LinkProps } from 'react-aria-components'
export { SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubItem, SidebarProvider, SidebarRail, useSidebar } from '../components/Sidebar'
export type { SidebarProps, SidebarProviderProps, SidebarStyle } from '../components/Sidebar'
function Mobile({open,onOpenChange,side,dir,label,width,children}: SidebarMobileProps) {
  return <Sheet isOpen={open} onOpenChange={onOpenChange} side={side} modalProps={{style: {width}, ...{'data-sidebar-mobile':''}}} dialogProps={{...{dir}}}>
    <SheetTitle className="forge-sidebar-sr">{label}</SheetTitle>{children}</Sheet>
}
export const Sidebar = forwardRef<HTMLDivElement, SidebarProps | SidebarSectionsProps>(function Sidebar(props, ref) {
  if ('sections' in props) return <SidebarSections {...props} ref={ref} />
  return <SidebarSurface {...props} ref={ref} mobilePanel={Mobile} /> })
type AriaAction = (LinkProps & {href:string}) | (ButtonProps & {href?:never})
export type SidebarMenuButtonProps = AriaAction & Pick<NativeMenuProps,'isActive'|'size'|'variant'|'tooltip'>
export function SidebarMenuButton({isActive=false,size='default',variant='default',tooltip,...props}:SidebarMenuButtonProps) {
  const attributes = {'data-slot':'sidebar-menu-button','data-size':size,'data-active':isActive,'data-variant':variant}
  return <SidebarButtonTooltip tooltip={tooltip}>{props.href !== undefined ? <Link aria-current={isActive ? 'page' : undefined} {...props} {...attributes}/> : <Button aria-current={isActive ? 'page' : undefined} {...props} {...attributes}/>}</SidebarButtonTooltip>
}
export function SidebarMenuSubButton({isActive=false,size='md',...props}:AriaAction & {size?:'sm'|'md';isActive?:boolean}) {
  const attributes = {'data-slot':'sidebar-menu-sub-button','data-size':size,'data-active':isActive}
  return props.href !== undefined ? <Link {...props} {...attributes} aria-current={isActive?'page':undefined}/> : <Button {...props} {...attributes}/>
}
export const SidebarGroupLabel = forwardRef<HTMLElement,HTMLAttributes<HTMLElement>&{elementType?:ElementType}>(function SidebarGroupLabel({elementType='div',...props},ref) {
  return createElement(elementType,{...props,ref,'data-slot':'sidebar-group-label'})
})
type NativeButtonProps = ComponentPropsWithoutRef<'button'>
type SidebarAriaButtonProps = Omit<NativeButtonProps, keyof ButtonProps> & Omit<ButtonProps, 'value'> & Pick<NativeButtonProps, 'value'>

// RAC filters the attributes it sends to the DOM. Keep its resolved press,
// focus and hover handlers, then supply the remaining native button attributes.
function sidebarButtonProps({render, disabled, isDisabled, value, ...props}: SidebarAriaButtonProps): ButtonProps {
  const native = Object.entries(props).filter(([key]) =>
    !/^(onPress|onHover|onFocusChange$|isPending$|preventFocusOnPress$|excludeFromTabOrder$)/.test(key))
  return {...props, isDisabled: disabled || isDisabled, value: typeof value === 'string' ? value : undefined,
    render(dom, state) {
      const extras = Object.fromEntries(native.filter(([key]) => !(key in dom)))
      const attributes = {...extras, ...dom, ...(value !== undefined && {value})}
      if (attributes.dangerouslySetInnerHTML) delete attributes.children
      return render ? render(attributes,state) : <button {...attributes} />
    }}
}
export const SidebarGroupAction = forwardRef<HTMLButtonElement, SidebarAriaButtonProps>(function SidebarGroupAction(props, ref) {
  return <Button {...sidebarButtonProps(props)} ref={ref} data-slot="sidebar-group-action" />
})
type TriggerProps = SidebarAriaButtonProps & Omit<ComponentPropsWithoutRef<typeof StyledButton>, keyof ButtonProps>
export const SidebarTrigger = forwardRef<HTMLButtonElement, TriggerProps>(function SidebarTrigger({children, onClick, ...props},ref) {
  const {id, toggleSidebar, isMobile, openMobile, open} = useSidebar()
  const {appearance,native} = splitButtonAppearance(props)
  return <StyledButton {...appearance} variant={appearance.variant ?? 'ghost'} size={appearance.size ?? 'icon-sm'}
    aria-label="Toggle Sidebar" aria-controls={id} aria-expanded={isMobile ? openMobile : open}
    {...sidebarButtonProps(native)} ref={ref} data-slot="sidebar-trigger"
    onClick={event => {onClick?.(event); if (!event.defaultPrevented) toggleSidebar()}}>
    {children ?? <PanelLeft20Regular aria-hidden="true" />}</StyledButton>
})
export function SidebarMenuAction({showOnHover=false,...props}:ButtonProps & {showOnHover?:boolean}) {return <Button {...props} data-slot="sidebar-menu-action" data-hover-only={showOnHover} />}

export const SidebarInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<typeof Input>>(function SidebarInput(props, ref) {
  return <Input {...props} ref={ref} data-slot="sidebar-input" />
})

type SidebarSeparatorProps = ComponentPropsWithoutRef<typeof Separator> & Omit<ComponentPropsWithoutRef<'hr'>, keyof ComponentPropsWithoutRef<typeof Separator>>
export const SidebarSeparator = forwardRef<HTMLElement, SidebarSeparatorProps>(function SidebarSeparator({elementType, orientation, render, ...props},ref) {
  return <Separator {...props} ref={ref} elementType={elementType} orientation={orientation} data-slot="sidebar-separator"
    render={(dom,state) => {
      const attributes={...props,...dom}
      if (render) {
        // RAC selects hr or div before calling this callback and supplies that element's props.
        const renderElement = render as (attrs: typeof attributes, state: undefined) => ReactElement
        return renderElement(attributes,state)
      }
      const tag=elementType ?? 'hr'
      return createElement(tag==='hr' && orientation==='vertical'?'div':tag,attributes)
    }} />
})

export const SidebarCollapsibleGroup = createSidebarCollapsibleGroup(props => <SidebarMenuButton {...props} />)
export type { SidebarCollapsibleGroupProps } from '../components/Sidebar'
