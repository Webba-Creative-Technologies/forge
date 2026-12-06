import { forwardRef, type HTMLAttributes } from 'react'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import '../styles/message.css'

export interface MessageProps extends HTMLAttributes<HTMLDivElement> { align?: 'start' | 'end' }

export const Message = forwardRef<HTMLDivElement, MessageProps>(function Message({ align = 'start', ...props }, ref) {
  return <div {...props} ref={ref} data-slot="message" data-align={align} />
})
export const MessageGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MessageGroup(props, ref) {
  return <div {...props} ref={ref} data-slot="message-group" />
})
export const MessageAvatar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MessageAvatar(props, ref) {
  return <div {...props} ref={ref} data-slot="message-avatar" />
})
export const MessageContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MessageContent(props, ref) {
  return <div {...props} ref={ref} data-slot="message-content" />
})
export const MessageHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MessageHeader(props, ref) {
  return <div {...props} ref={ref} data-slot="message-header" />
})
export const MessageFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MessageFooter(props, ref) {
  const { element, attach } = useForwardedElement(ref)
  useBrowserLayoutEffect(() => {
    const footer = element.current
    const content = footer?.parentElement
    const row = content?.parentElement
    if (!footer || content?.dataset.slot !== 'message-content' || row?.dataset.slot !== 'message') return

    // Keep the avatar next to the last surface even when footer actions wrap.
    const measure = () => {
      const surface = footer.previousElementSibling
      const offset = surface && footer.getClientRects().length
        ? Math.max(0, content.getBoundingClientRect().bottom - surface.getBoundingClientRect().bottom)
        : 0
      row.style.setProperty('--forge-message-footer-offset', `${offset}px`)
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(footer)
    observer?.observe(content)
    return () => {
      observer?.disconnect()
      row.style.removeProperty('--forge-message-footer-offset')
    }
  }, [element])
  return <div {...props} ref={attach} data-slot="message-footer" />
})
