import { createElement, forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import '../styles/item.css'

export interface ItemAppearance {
  size?: 'xs' | 'sm' | 'md' | 'default' | null
  variant?: 'plain' | 'subtle' | 'outlined' | 'default' | 'muted' | 'outline' | null
}

export interface ItemProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ItemAppearance {
  title?: ReactNode
  description?: ReactNode
  media?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  as?: 'article' | 'div' | 'li'
}

/** A display row with separate content and actions. */
export const Item = forwardRef<HTMLElement, ItemProps>(function Item({
  title, description, media, actions, children, as = 'div', size = 'default', variant = 'default', ...props
}, ref) {
  const compactApi = title !== undefined || description !== undefined || media !== undefined || actions !== undefined
  return createElement(as, {
    ...props, ref, 'data-slot': 'item', 'data-variant': variant, 'data-size': size, 'data-compact': compactApi || undefined,
  }, compactApi ? <>
    {media != null && <ItemMedia>{media}</ItemMedia>}
    <ItemContent>
      {title != null && <ItemTitle>{title}</ItemTitle>}
      {description != null && <div data-slot="item-description">{description}</div>}
      {children}
    </ItemContent>
    {actions != null && <ItemActions>{actions}</ItemActions>}
  </> : children)
})

export const ItemGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemGroup(props, ref) {
  return <div role="list" {...props} data-slot="item-group" ref={ref} />
})

export interface ItemMediaProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'icon' | 'image' | null
}
export const ItemMedia = forwardRef<HTMLDivElement, ItemMediaProps>(function ItemMedia({ variant = 'default', ...props }, ref) {
  return <div {...props} ref={ref} data-slot="item-media" data-variant={variant} />
})
export const ItemSeparator = forwardRef<HTMLHRElement, HTMLAttributes<HTMLHRElement>>(function ItemSeparator(props, ref) {
  return <hr {...props} ref={ref} data-slot="item-separator" />
})

export const ItemContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemContent(props, ref) {
  return <div {...props} ref={ref} data-slot="item-content" />
})

export const ItemTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemTitle(props, ref) {
  return <div {...props} ref={ref} data-slot="item-title" />
})

export const ItemDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function ItemDescription(props, ref) {
  return <p {...props} ref={ref} data-slot="item-description" />
})

export const ItemActions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemActions(props, ref) {
  return <div {...props} ref={ref} data-slot="item-actions" />
})

export const ItemHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="item-header" />
})

export const ItemFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ItemFooter(props, ref) {
  return <div {...props} ref={ref} data-slot="item-footer" />
})
