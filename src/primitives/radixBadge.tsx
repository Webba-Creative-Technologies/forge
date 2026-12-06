import { Children, cloneElement, forwardRef, type ReactElement, type ReactNode } from 'react'
import { Slot } from 'radix-ui'
import { Badge as ForgeBadge, type BadgeProps } from '../components/Badge'

type RadixBadgeProps = Omit<BadgeProps, 'render'> & { asChild?: boolean }

export const Badge = forwardRef<HTMLElement, RadixBadgeProps>(function Badge({ asChild = false, children, ...props }, ref) {
  if (!asChild) return <ForgeBadge {...props} ref={ref}>{children}</ForgeBadge>
  const child = Children.only(children) as ReactElement<{ children?: ReactNode }>
  return <ForgeBadge {...props} ref={ref} render={({ children: content, ...attributes }) =>
    <Slot.Root {...attributes}>{cloneElement(child, {}, content)}</Slot.Root>
  }>{child.props.children}</ForgeBadge>
})
