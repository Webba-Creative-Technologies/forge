import { Collapsible as P } from 'radix-ui'
import { cloneElement, forwardRef, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronRight16Regular } from '@fluentui/react-icons'
import '../styles/trace.css'

type RootProps = ComponentPropsWithoutRef<typeof P.Root>
type TraceCollapsibleProps = Omit<RootProps, 'open'> & ({ open?: undefined } | { open: boolean; onOpenChange: NonNullable<RootProps['onOpenChange']> })
export const TraceCollapsible = forwardRef<HTMLDivElement, TraceCollapsibleProps>(function TraceCollapsible(props, ref) {
  return <P.Root {...props} ref={ref} data-slot="trace-collapsible" />
})
export const TraceCollapsibleTrigger = forwardRef<HTMLButtonElement, Omit<ComponentPropsWithoutRef<typeof P.Trigger>, 'children'> & { children?: ReactNode }>(
  function TraceCollapsibleTrigger({ children, asChild, ...props }, ref) {
    const chevron = <ChevronRight16Regular aria-hidden="true" data-slot="trace-chevron" />
    return <P.Trigger {...props} asChild={asChild} ref={ref} data-slot="trace-collapsible-trigger">
      {asChild && isValidElement<{ children?: ReactNode }>(children)
        ? cloneElement(children, {}, <>{children.props.children}{chevron}</>)
        : <>{children}{chevron}</>}
    </P.Trigger>
  }
)
export const TraceCollapsibleContent = forwardRef<HTMLDivElement, Omit<ComponentPropsWithoutRef<typeof P.Content>, 'children' | 'className'> & { children?: ReactNode; className?: string }>(
  function TraceCollapsibleContent({ children, className, asChild, ...props }, ref) {
    const inner = (content: ReactNode) => <div className={className} data-slot="trace-collapsible-content-inner">{content}</div>
    return <P.Content {...props} ref={ref} asChild={asChild} data-slot="trace-collapsible-content">
      {asChild && isValidElement<{ children?: ReactNode }>(children)
        ? cloneElement(children, {}, inner(children.props.children))
        : inner(children)}
    </P.Content>
  }
)
