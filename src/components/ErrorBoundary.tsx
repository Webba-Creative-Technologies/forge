import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ArrowCounterclockwise16Regular, Warning24Regular } from '@fluentui/react-icons'
import { VStack } from '../hooks/useResponsive'
import { usePanelEntrance, type PanelEntrance } from '../hooks/usePanelEntrance'
import { Button } from './Button'
import { Card } from './Card'
import { Heading, Text } from './Typography'

export interface ErrorBoundaryProps {
  children: ReactNode
  /** Entry animation for the built-in fallback. Defaults to 'none'. */
  entrance?: PanelEntrance
  /** Render a custom fallback with the caught error and a retry callback. */
  fallback?: (error: Error, reset: () => void) => ReactNode
  /** Called with the caught error and its React component stack. */
  onError?: (error: Error, info: ErrorInfo) => void
  /** Restore application state before a manual or key-driven retry. */
  onReset?: () => void
  /** Retry a failed subtree when the keys change in length or value. */
  resetKeys?: unknown[]
}

interface State {
  error: Error | null
}

const genericMessage = 'An unexpected error occurred while rendering this section.'

function asError(thrown: unknown): Error {
  // JavaScript can throw any value, including null, which denotes healthy state here.
  return thrown instanceof Error ? thrown : new Error(typeof thrown === 'string' ? thrown : genericMessage)
}

/** Isolates errors thrown by descendants during React rendering and lifecycle work. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { error: null }

  static getDerivedStateFromError(thrown: unknown): State {
    return { error: asError(thrown) }
  }

  componentDidCatch(thrown: unknown, info: ErrorInfo) {
    this.props.onError?.(asError(thrown), info)
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps, previousState: State) {
    // A key change can cause the error. Only retry if the fallback was already showing.
    if (!previousState.error || !this.state.error) return
    const previous = previousProps.resetKeys ?? []
    const current = this.props.resetKeys ?? []
    if (previous.length !== current.length || current.some((key, index) => !Object.is(key, previous[index]))) {
      this.reset()
    }
  }

  reset = () => {
    if (this.state.error) {
      this.props.onReset?.()
      this.setState({ error: null })
    }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    if (this.props.fallback) return this.props.fallback(error, this.reset)
    return <DefaultFallback error={error} reset={this.reset} entrance={this.props.entrance} />
  }
}

function DefaultFallback({ error, reset, entrance = 'none' }: { error: Error; reset: () => void; entrance?: PanelEntrance }) {
  const attach = usePanelEntrance<HTMLDivElement>(entrance)
  return (
    <Card ref={attach} data-entrance={entrance} padding="lg" style={{ width: '100%', maxWidth: '26rem', minWidth: 0, marginInline: 'auto', boxSizing: 'border-box' }}>
      <VStack align="center" gap="md">
        <div role="alert" style={{ width: '100%', textAlign: 'center', overflowWrap: 'anywhere' }}>
          <VStack align="center" gap="sm">
            <span data-entrance-media="" style={{ display: 'inline-flex', color: 'var(--error)' }}>
              <Warning24Regular aria-hidden="true" />
            </span>
            <VStack gap="xs">
              <Heading level={3} size="md">Something went wrong</Heading>
              <Text size="sm" color="secondary">{error.message || genericMessage}</Text>
            </VStack>
          </VStack>
        </div>
        <Button type="button" variant="primary" size="sm" icon={<ArrowCounterclockwise16Regular aria-hidden="true" />} onClick={reset}>
          Try again
        </Button>
      </VStack>
    </Card>
  )
}
