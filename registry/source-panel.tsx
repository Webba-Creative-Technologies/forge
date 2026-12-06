'use client'

import { DocumentText20Regular, Open16Regular } from '@fluentui/react-icons'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Text, Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle, VStack } from 'wss3-forge'

export interface PanelSource {
  id: string
  title: string
  url: string
  excerpt: string
  origin?: string
}

export interface SourcePanelProps {
  sources: readonly PanelSource[]
  label?: string
}

export function SourcePanel({ sources, label = 'Sources' }: SourcePanelProps) {
  return (
      <Card variant="outlined">
        <CardHeader>
          <CardTitle>{label}</CardTitle>
          <CardDescription>{sources.length === 1 ? '1 reference' : `${sources.length} references`}</CardDescription>
        </CardHeader>
        <CardContent>
          {sources.length === 0 ? <Text color="secondary">No sources were provided.</Text> : (
            <Trace role="list" aria-label={label}>
              {sources.map(source => <TraceCollapsible role="listitem" key={source.id}>
                <TraceCollapsibleTrigger>
                  <TraceLine>
                    <TraceIcon><DocumentText20Regular /></TraceIcon>
                    <TraceTitle>{source.title}</TraceTitle>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <VStack gap="sm" align="start">
                    {source.origin && <Text color="muted" size="xs">{source.origin}</Text>}
                    <Text color="secondary" size="sm">{source.excerpt}</Text>
                    <Button href={source.url} aria-label={`Open source ${source.title}`} variant="secondary" size="sm"
                      rightIcon={<Open16Regular aria-hidden="true" />}>Open source</Button>
                  </VStack>
                </TraceCollapsibleContent>
              </TraceCollapsible>)}
            </Trace>
          )}
        </CardContent>
      </Card>
  )
}
