import { Button, Disclosure, DisclosurePanel } from 'react-aria-components'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronRight16Regular } from '@fluentui/react-icons'
import '../styles/trace.css'

type RootProps = ComponentPropsWithoutRef<typeof Disclosure>
type TraceCollapsibleProps = Omit<RootProps, 'isExpanded'> & ({ isExpanded?: undefined } | { isExpanded: boolean; onExpandedChange: NonNullable<RootProps['onExpandedChange']> })
export const TraceCollapsible = forwardRef<HTMLDivElement, TraceCollapsibleProps>(function TraceCollapsible(props, ref) {
  return <Disclosure {...props} ref={ref} data-slot="trace-collapsible" />
})
export const TraceCollapsibleTrigger = forwardRef<HTMLButtonElement, Omit<ComponentPropsWithoutRef<typeof Button>, 'children'> & { children?: ReactNode }>(
  function TraceCollapsibleTrigger({ children, ...props }, ref) {
    return <Button slot="trigger" {...props} ref={ref} data-slot="trace-collapsible-trigger">{children}<ChevronRight16Regular aria-hidden="true" data-slot="trace-chevron" /></Button>
  }
)
export const TraceCollapsibleContent = forwardRef<HTMLDivElement, Omit<ComponentPropsWithoutRef<typeof DisclosurePanel>, 'children' | 'className'> & { children?: ReactNode; className?: string }>(
  function TraceCollapsibleContent({ children, className, ...props }, ref) {
    return <DisclosurePanel {...props} ref={ref} data-slot="trace-collapsible-content"><div className={className} data-slot="trace-collapsible-content-inner">{children}</div></DisclosurePanel>
  }
)
