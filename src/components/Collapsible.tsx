import { createContext, forwardRef, useContext, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { ChevronDown20Regular } from '@fluentui/react-icons'
import { Button, type ButtonProps } from './Button'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

interface DisclosureState {
  open: boolean
  disabled: boolean
  id: string
  mountedId: string | null
  setMountedId: (id: string | null) => void
  toggle: () => void
}
const DisclosureContext = createContext<DisclosureState | null>(null)
function useDisclosure() {
  const state = useContext(DisclosureContext)
  if (!state) throw new Error('Wrap CollapsibleTrigger and CollapsibleContent in Collapsible.')
  return state
}

export interface CollapsibleProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  icon?: ReactNode
  headerAction?: ReactNode
  variant?: 'default' | 'ghost' | 'card'
}
export type CollapsibleTriggerProps = ButtonProps
export interface CollapsibleContentProps extends ComponentPropsWithoutRef<'div'> {
  keepMounted?: boolean
  forceMount?: boolean
}

export const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(function Collapsible({
  title, open, defaultOpen = false, onOpenChange, disabled = false, children, icon, headerAction,
  variant = 'default', style, ...props
}, ref) {
  const [internal, setInternal] = useState(defaultOpen)
  const expanded = open ?? internal
  const id = useId()
  const [mountedId, setMountedId] = useState<string | null>(null)
  function toggle() {
    if (disabled) return
    if (open === undefined) setInternal(!expanded)
    onOpenChange?.(!expanded)
  }
  const compact = title !== undefined
  return <DisclosureContext.Provider value={{ open: expanded, disabled, id, mountedId, setMountedId, toggle }}>
    <div ref={ref} data-forge-part="collapsible" data-disabled={disabled || undefined} data-state={expanded ? 'open' : 'closed'} {...props}
      style={compact ? { background: variant === 'ghost' ? 'transparent' : 'var(--bg-secondary)',
        border: variant === 'card' ? '1px solid var(--border-color)' : undefined,
        borderRadius: 'var(--radius-md)', ...style } : style}>
      {compact ? <>
        <div style={{ display: 'flex', alignItems: 'center', padding: variant === 'ghost' ? '.4rem 0' : '.6rem 1rem', gap: '.5rem' }}>
          <CollapsibleTrigger variant="ghost" style={{ flex: 1, justifyContent: 'flex-start', minWidth: 0 }}>
            {icon}<span style={{ flex: 1, minWidth: 0, textAlign: 'start', whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{title}</span>
            <ChevronDown20Regular aria-hidden="true" style={{ transform: expanded ? 'rotate(180deg)' : undefined }} />
          </CollapsibleTrigger>
          {headerAction}
        </div>
        <CollapsibleContent keepMounted style={{ padding: variant === 'ghost' ? '0 0 .75rem' : '0 1.25rem 1.25rem' }}>{children}</CollapsibleContent>
      </> : children}
    </div>
  </DisclosureContext.Provider>
})

export const CollapsibleTrigger = forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(function CollapsibleTrigger({
  variant = 'secondary', disabled, onClick, ...props
}, ref) {
  const state = useDisclosure()
  return <Button ref={ref} type="button" variant={variant} {...props} data-forge-part="collapsible-trigger" aria-expanded={state.open}
    aria-controls={state.mountedId ?? (state.open ? state.id : undefined)} disabled={state.disabled || disabled} onClick={event => { onClick?.(event); if (!event.defaultPrevented) state.toggle() }} />
})

export const CollapsibleContent = forwardRef<HTMLDivElement, CollapsibleContentProps>(function CollapsibleContent({
  keepMounted = false, forceMount = false, id, children, ...props
}, ref) {
  const state = useDisclosure()
  const mounted = state.open || keepMounted || forceMount
  const panelId = id ?? state.id
  const { setMountedId } = state
  useBrowserLayoutEffect(() => {
    if (!mounted) return
    setMountedId(panelId)
    return () => setMountedId(null)
  }, [mounted, panelId, setMountedId])
  if (!mounted) return null
  return <div {...props} ref={ref} id={panelId} data-forge-part="collapsible-content"
    data-state={state.open ? 'open' : 'closed'} hidden={!state.open || props.hidden} style={state.open ? props.style : { ...props.style, display: 'none' }}>{children}</div>
})
