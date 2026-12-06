import { forwardRef, type HTMLAttributes, type Ref } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { Badge as ForgeBadge, type BadgeProps } from '../components/Badge'
import type { BadgeVariant } from '../types'

type BadgeState = { slot: string; variant: BadgeVariant }
type BaseBadgeProps = Omit<BadgeProps, 'render'> & { render?: useRender.RenderProp<BadgeState> }

function BadgeSurface({ render, state, attributes }: {
  render: useRender.RenderProp<BadgeState>
  state: BadgeState
  attributes: HTMLAttributes<HTMLElement> & { ref: Ref<HTMLElement> }
}) {
  const { ref, ...props } = attributes
  return useRender({ defaultTagName: 'span', render, state, props, ref })
}

export const Badge = forwardRef<HTMLElement, BaseBadgeProps>(function Badge({ render, variant = 'default', ...props }, ref) {
  return <ForgeBadge {...props} ref={ref} variant={variant}
    render={render && (attributes => <BadgeSurface render={render} state={{ slot: 'badge', variant: variant ?? 'default' }} attributes={attributes} />)} />
})
