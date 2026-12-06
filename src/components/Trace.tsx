import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { VStack } from '../hooks/useResponsive'
import { Accordion, AccordionItem } from './Accordion'
import { Badge } from './Badge'
import { Marker, MarkerContent, MarkerIcon } from './Marker'
import '../styles/trace.css'

export type TraceStatus = 'running' | 'completed' | 'error' | 'skipped'

export interface TraceEntry {
  id: string
  title: string
  description?: string
  status?: TraceStatus
  icon?: ReactNode
  details?: ReactNode
}

export interface TraceProps {
  entries: readonly TraceEntry[]
  label?: string
  defaultExpanded?: string[]
}

const statusAppearance = {
  running: { label: 'Running', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  error: { label: 'Failed', variant: 'error' },
  skipped: { label: 'Skipped', variant: 'secondary' },
} as const

export type TraceRootProps = HTMLAttributes<HTMLDivElement> & { entries?: never }
export type TraceLineProps = HTMLAttributes<HTMLSpanElement> & { status?: 'running' | 'error' | 'pending' }
export const Trace = forwardRef<HTMLElement, TraceProps | TraceRootProps>(function Trace(props, ref) {
  if (props.entries === undefined) return <div {...props} ref={ref as React.Ref<HTMLDivElement>} data-slot="trace" />
  const { entries, label = 'Execution trace', defaultExpanded } = props
  return (
    <section ref={ref} aria-label={label}>
      <Accordion type="multiple" defaultValue={defaultExpanded}>
        {entries.map(entry => {
          const status = entry.status && statusAppearance[entry.status]
          const badge = status && <Badge size="sm" variant={status.variant}>{status.label}</Badge>
          return entry.details == null ? (
            <Marker key={entry.id} variant="border">
              {entry.icon && <MarkerIcon>{entry.icon}</MarkerIcon>}
              <MarkerContent><VStack as="span" gap="xs" align="start">
                {entry.title}
                {entry.description}
                {badge}
              </VStack></MarkerContent>
            </Marker>
          ) : (
            <AccordionItem key={entry.id} value={entry.id} title={entry.title} subtitle={entry.description} icon={entry.icon} badge={badge}>
              {entry.details}
            </AccordionItem>
          )
        })}
      </Accordion>
    </section>
  )
})

export const TraceLine = forwardRef<HTMLSpanElement, TraceLineProps>(function TraceLine({ status, ...props }, ref) {
  return <span {...props} ref={ref} data-slot="trace-line" data-status={status} />
})
export const TraceIcon = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function TraceIcon(props, ref) {
  return <span aria-hidden="true" {...props} ref={ref} data-slot="trace-icon" />
})
export const TraceTitle = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function TraceTitle(props, ref) {
  return <span {...props} ref={ref} data-slot="trace-title" />
})
export const TraceDescription = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function TraceDescription(props, ref) {
  return <span {...props} ref={ref} data-slot="trace-description" />
})
