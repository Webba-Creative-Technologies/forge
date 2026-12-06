import { Checkmark16Regular, Clock16Regular, ErrorCircle16Regular } from '@fluentui/react-icons'
import { Card, CardContent, CardHeader, CardTitle, SpinnerIcon, Text, Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from 'wss3-forge'

export interface RunEvent {
  id: string
  title: string
  status: 'pending' | 'running' | 'completed' | 'error'
  detail?: string
}

export interface RunTraceProps {
  events: readonly RunEvent[]
  label?: string
}

const statuses = {
  pending: { text: 'Pending', line: 'pending', Icon: Clock16Regular },
  running: { text: 'Running', line: 'running', Icon: SpinnerIcon },
  completed: { text: 'Completed', line: undefined, Icon: Checkmark16Regular },
  error: { text: 'Failed', line: 'error', Icon: ErrorCircle16Regular },
} as const

export function RunTrace({ events, label = 'Run trace' }: RunTraceProps) {
  const completed = events.filter(event => event.status === 'completed').length
  return (
    <Card variant="outlined">
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <Text role="status" size="xs" color="secondary">
          {events.length ? `${completed} of ${events.length} completed` : 'No events yet.'}
        </Text>
      </CardHeader>
      {events.length > 0 && <CardContent>
        <Trace role="list" aria-label={label}>
          {events.map(event => {
            const { text, line, Icon } = statuses[event.status]
            const step = <TraceLine status={line}>
              <TraceIcon><Icon /></TraceIcon>
              <TraceTitle>{event.title}</TraceTitle>
              <TraceDescription>{text}</TraceDescription>
            </TraceLine>
            return event.detail ? (
              <TraceCollapsible role="listitem" key={event.id}>
                <TraceCollapsibleTrigger>{step}</TraceCollapsibleTrigger>
                <TraceCollapsibleContent>{event.detail}</TraceCollapsibleContent>
              </TraceCollapsible>
            ) : <div role="listitem" key={event.id}>{step}</div>
          })}
        </Trace>
      </CardContent>}
    </Card>
  )
}
