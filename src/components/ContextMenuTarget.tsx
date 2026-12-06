import { forwardRef, type ButtonHTMLAttributes } from 'react'
import '../styles/context-menu.css'

export interface ContextMenuTargetProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  mouseLabel?: string
  touchLabel?: string
}

/** A focusable, touch-aware target for file tiles, canvases and context menu demonstrations. */
export const ContextMenuTarget = forwardRef<HTMLButtonElement, ContextMenuTargetProps>(function ContextMenuTarget({
  children, mouseLabel = 'Right click here', touchLabel = 'Long press here', type = 'button', ...props
}, ref) {
  return <button type={type} {...props} ref={ref} data-forge-part="context-menu-target">
    {children ?? <><span data-gesture="mouse">{mouseLabel}</span><span data-gesture="touch">{touchLabel}</span></>}
  </button>
})
