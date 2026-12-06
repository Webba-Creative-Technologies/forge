import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../components/Collapsible'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronRight16Regular } from '@fluentui/react-icons'
import '../styles/trace.css'

type RootProps = ComponentPropsWithoutRef<typeof Collapsible>
type TraceCollapsibleProps = Omit<RootProps, 'open'> & ({ open?: undefined } | { open: boolean; onOpenChange: NonNullable<RootProps['onOpenChange']> })
export const TraceCollapsible = forwardRef<HTMLDivElement, TraceCollapsibleProps>(function TraceCollapsible(props, ref) {
  return <Collapsible {...props} ref={ref} data-slot="trace-collapsible" />
})
export const TraceCollapsibleTrigger = forwardRef<HTMLButtonElement, Omit<ComponentPropsWithoutRef<typeof CollapsibleTrigger>, 'children'> & { children?: ReactNode }>(
  function TraceCollapsibleTrigger({ children, ...props }, ref) {
    return <CollapsibleTrigger {...props} ref={ref} variant="ghost" style={{ padding: 0, minHeight: 0, height: 'auto', color: 'inherit', background: 'transparent', border: 0, boxShadow: 'none', ...props.style }} data-slot="trace-collapsible-trigger">{children}<ChevronRight16Regular aria-hidden="true" data-slot="trace-chevron" /></CollapsibleTrigger>
  }
)
export const TraceCollapsibleContent = forwardRef<HTMLDivElement, Omit<ComponentPropsWithoutRef<typeof CollapsibleContent>, 'children' | 'className'> & { children?: ReactNode; className?: string }>(
  function TraceCollapsibleContent({ children, className, ...props }, ref) {
    return <CollapsibleContent {...props} ref={ref} data-slot="trace-collapsible-content"><div className={className} data-slot="trace-collapsible-content-inner">{children}</div></CollapsibleContent>
  }
)
