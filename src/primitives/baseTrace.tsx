import { useRender } from '@base-ui/react/use-render'
import { Collapsible as P } from '@base-ui/react/collapsible'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronRight16Regular } from '@fluentui/react-icons'
import '../styles/trace.css'

type RootProps = ComponentPropsWithoutRef<typeof P.Root>
type TraceCollapsibleProps = Omit<RootProps, 'open'> & ({ open?: undefined } | { open: boolean; onOpenChange: NonNullable<RootProps['onOpenChange']> })
export const TraceCollapsible = forwardRef<HTMLDivElement, TraceCollapsibleProps>(function TraceCollapsible(props, ref) {
  return <P.Root {...props} ref={ref} data-slot="trace-collapsible" />
})
export const TraceCollapsibleTrigger = forwardRef<HTMLButtonElement, Omit<ComponentPropsWithoutRef<typeof P.Trigger>, 'children'> & { children?: ReactNode }>(
  function TraceCollapsibleTrigger({ children, ...props }, ref) {
    return <P.Trigger {...props} ref={ref} data-slot="trace-collapsible-trigger">{children}<ChevronRight16Regular aria-hidden="true" data-slot="trace-chevron" /></P.Trigger>
  }
)
type PanelProps = ComponentPropsWithoutRef<typeof P.Panel>

function PanelSurface({ attributes, render, state, children }: {
  attributes: useRender.ElementProps<'div'>; render: PanelProps['render']; state: P.Panel.State; children: ReactNode
}) {
  const { ref, ...props } = attributes
  return useRender({ defaultTagName: 'div', ref, render, state: { ...state }, props: { ...props, children } })
}

export const TraceCollapsibleContent = forwardRef<HTMLDivElement, PanelProps>(
  function TraceCollapsibleContent({ children, className, render, ...props }, ref) {
    return <P.Panel {...props} ref={ref} data-slot="trace-collapsible-content" render={(attributes, state) =>
      <PanelSurface attributes={attributes} state={state} render={render}>
        <div className={typeof className === 'function' ? className(state) : className} data-slot="trace-collapsible-content-inner">{children}</div>
      </PanelSurface>} />
  }
)
