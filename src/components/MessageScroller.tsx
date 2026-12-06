import { ArrowDown16Regular, ArrowUp16Regular } from '@fluentui/react-icons'
import { createContext, forwardRef, useContext, useImperativeHandle, useMemo, useRef, useState, useSyncExternalStore, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { useForgePart, type ForgePartProps } from '../hooks/useForgePart'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { TranscriptController, type MessageScrollerDefaultScrollPosition } from './messageScrollerController'
import { Button } from './Button'
import '../styles/message-scroller.css'

export type { MessageScrollerDefaultScrollPosition, MessageScrollerScrollAlign, MessageScrollerScrollOptions, MessageScrollerScrollable, MessageScrollerVisibilityState } from './messageScrollerController'
export type MessageScrollerButtonDirection = 'start' | 'end'
export type MessageScrollerButtonRenderState = { active: boolean; direction: MessageScrollerButtonDirection }
export interface MessageScrollerProviderProps {
  children?: ReactNode
  autoScroll?: boolean
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold?: number
  scrollPreviousItemPeek?: number
  scrollMargin?: number
}
export type MessageScrollerViewportProps = React.ComponentProps<'div'> & {preserveScrollOnPrepend?: boolean}
export type MessageScrollerContentProps = React.ComponentProps<'div'> & {spacerClassName?: string}
export type MessageScrollerItemProps = React.ComponentProps<'div'> & {messageId?: string; scrollAnchor?: boolean}
export type MessageScrollerButtonProps = ForgePartProps<'button', MessageScrollerButtonRenderState> &
  Pick<ComponentPropsWithoutRef<typeof Button>, 'variant' | 'size'> & {behavior?: ScrollBehavior; direction?: MessageScrollerButtonDirection}

const TranscriptContext = createContext<TranscriptController | null>(null)

function useTranscript() {
  const transcript = useContext(TranscriptContext)
  if (!transcript) throw new Error('Wrap transcript parts in MessageScrollerProvider.')
  return transcript
}

export function MessageScrollerProvider({children, autoScroll = false, defaultScrollPosition = 'end',
  scrollEdgeThreshold = 8, scrollPreviousItemPeek = 64, scrollMargin = 0}: MessageScrollerProviderProps) {
  const reducedMotion = useReducedMotion()
  const settings = useMemo(() => ({autoScroll, reducedMotion, defaultScrollPosition, scrollEdgeThreshold, scrollPreviousItemPeek, scrollMargin}),
    [autoScroll, reducedMotion, defaultScrollPosition, scrollEdgeThreshold, scrollPreviousItemPeek, scrollMargin])
  const [controller] = useState(() => new TranscriptController(settings))
  useBrowserLayoutEffect(() => controller.configure(settings), [controller, settings])
  return <TranscriptContext.Provider value={controller}>{children}</TranscriptContext.Provider>
}

export function useMessageScroller() {
  const {scrollToEnd, scrollToStart, scrollToMessage} = useTranscript()
  return useMemo(() => ({scrollToEnd, scrollToStart, scrollToMessage}), [scrollToEnd, scrollToStart, scrollToMessage])
}
export function useMessageScrollerScrollable() {
  const controller = useTranscript()
  return useSyncExternalStore(controller.subscribe, controller.getEdges, controller.getEdges)
}
export function useMessageScrollerVisibility() {
  const controller = useTranscript()
  return useSyncExternalStore(controller.subscribeVisibility, controller.getVisible, controller.getVisible)
}

export interface MessageScrollerItem {
  id: string
  content: ReactNode
}

export interface MessageScrollerProps {
  items: readonly MessageScrollerItem[]
  label?: string
  height?: number | string
  gap?: number | string
  initialPosition?: 'start' | 'end'
  anchorId?: string
  follow?: boolean
  showJumpButton?: boolean
}

type MessageScrollerRootProps = ComponentPropsWithoutRef<'div'>
type MessageScrollerListProps = MessageScrollerProps

const MessageScrollerRoot = forwardRef<HTMLDivElement, MessageScrollerRootProps>(function MessageScrollerRoot(props, ref) {
  const transcript = useTranscript()
  return <div data-forge-part="message-scroller" data-pending-scroll={transcript.awaitingPosition ? '' : undefined} {...props} ref={ref} />
})
export const MessageScrollerViewport = forwardRef<HTMLDivElement, MessageScrollerViewportProps>(function MessageScrollerViewport({
  preserveScrollOnPrepend = true, onScroll, onWheel, onTouchMove, onPointerDown, onClick, onKeyDown, ...props
}, ref) {
  const controller = useTranscript()
  const viewport = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => viewport.current!, [])
  useBrowserLayoutEffect(() => { controller.preserve = preserveScrollOnPrepend }, [controller, preserveScrollOnPrepend])
  useBrowserLayoutEffect(() => controller.mount(viewport.current!), [controller])
  return <div ref={viewport} data-forge-part="message-scroller-viewport" data-pending-scroll={controller.awaitingPosition ? '' : undefined}
    tabIndex={0} role="region" aria-label="Messages" {...props}
    onScroll={event => { onScroll?.(event); controller.scrolled() }}
    onWheel={event => { onWheel?.(event); if (!event.defaultPrevented) controller.userIntent() }}
    onTouchMove={event => { onTouchMove?.(event); if (!event.defaultPrevented) controller.userIntent() }}
    onPointerDown={event => {
      onPointerDown?.(event)
      const view = event.currentTarget
      if (event.defaultPrevented || event.target !== view) return
      const left = view.getBoundingClientRect().left + view.clientLeft
      if (event.clientX < left || event.clientX >= left + view.clientWidth) controller.userIntent()
    }}
    onClick={event => {
      onClick?.(event)
      if (!event.defaultPrevented && event.target instanceof Element && event.target.closest('a[href], button, input, select, textarea')) controller.userIntent()
    }}
    onKeyDown={event => {
      onKeyDown?.(event)
      if (!event.defaultPrevented && ['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) controller.userIntent()
    }} />
})
export const MessageScrollerContent = forwardRef<HTMLDivElement, MessageScrollerContentProps>(function MessageScrollerContent({children, spacerClassName, ...props}, ref) {
  return <div role="log" aria-relevant="additions" data-forge-part="message-scroller-content" {...props} ref={ref}>
    {children}<div hidden aria-hidden="true" data-message-scroller-spacer="" className={spacerClassName} />
  </div>
})
export const MessageScrollerItem = forwardRef<HTMLDivElement, MessageScrollerItemProps>(function MessageScrollerItem({messageId, scrollAnchor = false, ...props}, ref) {
  return <div data-forge-part="message-scroller-item" data-message-id={messageId} data-scroll-anchor={scrollAnchor} {...props} ref={ref} />
})
export const MessageScrollerButton = forwardRef<HTMLButtonElement, MessageScrollerButtonProps>(function MessageScrollerButton({
  direction = 'end', behavior = 'smooth', children, render, variant = 'secondary', size = 'icon-sm', 'aria-label': label, onClick, tabIndex, ...props
}, ref) {
  const active = useMessageScrollerScrollable()[direction]
  const controller = useTranscript()
  const buttonProps: React.ComponentPropsWithRef<'button'> & Record<string, unknown> = {
    type: 'button', ...props, ref, disabled: !active || props.disabled, tabIndex: active ? tabIndex : -1,
    'data-forge-part': 'message-scroller-button', 'data-active': String(active), 'data-direction': direction,
    'aria-label': label ?? (children ? undefined : 'Scroll to ' + direction), 'aria-hidden': !active || undefined,
    children: children ?? (direction === 'start' ? <ArrowUp16Regular /> : <ArrowDown16Regular />),
    onClick(event) {
      onClick?.(event)
      if (active && !event.defaultPrevented) {
        controller.focusViewport()
        if (direction === 'start') controller.scrollToStart({behavior})
        else controller.scrollToEnd({behavior})
      }
    },
  }
  return useForgePart('button', render ?? <Button variant={variant} size={size} />, buttonProps, {active, direction})
})

function Transcript({items, label = 'Conversation', height = '24rem', gap = 'var(--spacing-md)', anchorId, showJumpButton = true, rootRef}:
  MessageScrollerListProps & {rootRef: React.ForwardedRef<HTMLDivElement>}) {
  const viewport = useRef<HTMLDivElement>(null)
  const {scrollToMessage, scrollToEnd} = useMessageScroller()
  const {end} = useMessageScrollerScrollable()
  const anchorAvailable = anchorId !== undefined && items.some(item => item.id === anchorId)
  useBrowserLayoutEffect(() => {
    if (anchorAvailable && anchorId) scrollToMessage(anchorId, {align: 'start', behavior: 'instant'})
  }, [anchorAvailable, anchorId, scrollToMessage])
  return <MessageScrollerRoot ref={rootRef} style={{height: 'auto'}}>
    <MessageScrollerViewport ref={viewport} aria-label={label} style={{height, flex: 'none'}}>
      <MessageScrollerContent style={{gap, padding: 'var(--spacing-xs)'}}>
        {items.map(item => <MessageScrollerItem key={item.id} messageId={item.id}>{item.content}</MessageScrollerItem>)}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    {showJumpButton && <Button variant="secondary" size="sm" icon={<ArrowDown16Regular />}
      style={{alignSelf: 'start', marginTop: 'var(--spacing-sm)', visibility: end ? 'visible' : 'hidden'}}
      aria-disabled={!end} onClick={() => {
        if (!end) return
        scrollToEnd({behavior: 'instant'})
        viewport.current?.focus({preventScroll: true})
      }}>Jump to latest</Button>}
  </MessageScrollerRoot>
}

export const MessageScroller = forwardRef<HTMLDivElement, MessageScrollerProps | MessageScrollerRootProps>(function MessageScroller(props, ref) {
  if ('items' in props) return <MessageScrollerProvider autoScroll={props.follow ?? true} defaultScrollPosition={props.initialPosition ?? 'end'} scrollEdgeThreshold={16}>
    <Transcript {...props} rootRef={ref} />
  </MessageScrollerProvider>
  return <MessageScrollerRoot {...props} ref={ref} />
})
