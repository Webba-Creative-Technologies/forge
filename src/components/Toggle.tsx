import {
  forwardRef, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react'
import { Button, type ButtonProps } from './Button'
import { useToolbarGroup } from './toolbarContext'
import { CompoundToggleGroup, CompoundToggleGroupItem, type CompoundToggleGroupProps } from './CompoundToggleGroup'

export interface ToggleProps extends Omit<ButtonProps, 'type' | 'aria-pressed'> {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean, event: MouseEvent<HTMLButtonElement>) => void
  /** @default 'secondary' */
  pressedVariant?: ButtonProps['variant']
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
  pressed, defaultPressed = false, onPressedChange, onClick, variant = 'default', pressedVariant, style, ...props
}, ref) {
  const [internal, setInternal] = useState(defaultPressed)
  const selected = pressed ?? internal
  const idleVariant = variant === 'outline' ? 'secondary' : !variant || variant === 'default' ? 'ghost' : variant
  const selectedOutline = selected && variant === 'outline' && !pressedVariant
  return <Button data-slot="toggle" {...props} ref={ref} type="button" aria-pressed={selected} variant={selected ? pressedVariant ?? 'secondary' : idleVariant}
    data-forge-selected-outline={selectedOutline || undefined}
    style={selectedOutline ? { backgroundColor: 'var(--forge-toggle-selected-fill)', ...style } : style}
    onClick={event => {
      onClick?.(event)
      if (event.defaultPrevented) return
      const next = !selected
      if (pressed === undefined) setInternal(next)
      onPressedChange?.(next, event)
    }} />
})

export interface ToggleGroupItem {
  id: string
  label: ReactNode
  ariaLabel?: string
  icon?: ReactNode
  disabled?: boolean
}

export interface ToggleGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue'> {
  items: readonly ToggleGroupItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  selectionMode?: 'single' | 'multiple'
  orientation?: 'horizontal' | 'vertical'
  required?: boolean
  disabled?: boolean
  size?: ButtonProps['size']
}

function selectedValues(value: readonly string[], items: readonly ToggleGroupItem[], selectionMode: 'single' | 'multiple') {
  const known = value.filter(id => items.some(item => item.id === id))
  return selectionMode === 'single' ? known.slice(0, 1) : [...new Set(known)]
}

export const ToggleGroupItem = CompoundToggleGroupItem

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps | CompoundToggleGroupProps>(function ToggleGroup(props, ref) {
  if ('items' in props) return <DataToggleGroup {...props} groupRef={ref} />
  return <CompoundToggleGroup {...props} ref={ref} />
})

function DataToggleGroup({
  items, value, defaultValue = [], onValueChange, selectionMode = 'single', orientation,
  required = false, disabled = false, size = 'md', style, groupRef, ...props
}: ToggleGroupProps & { groupRef: React.ForwardedRef<HTMLDivElement> }) {
  const toolbar = useToolbarGroup(groupRef)
  const axis = orientation ?? toolbar.toolbarOrientation ?? 'horizontal'
  const [internal, setInternal] = useState(defaultValue)
  const [focusedId, setFocusedId] = useState<string>()
  const refs = useRef(new Map<string, HTMLButtonElement>())
  const selected = selectedValues(value ?? internal, items, selectionMode)
  const enabled = disabled ? [] : items.filter(item => !item.disabled)
  const tabId = enabled.find(item => item.id === focusedId)?.id ??
    enabled.find(item => selected.includes(item.id))?.id ?? enabled[0]?.id

  function change(id: string, next: boolean) {
    if (required && !next && selected.length === 1) return
    const nextValue = next
      ? (selectionMode === 'single' ? [id] : [...selected, id])
      : selected.filter(selectedId => selectedId !== id)
    if (value === undefined) setInternal(nextValue)
    onValueChange?.(nextValue)
  }

  function onItemKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const horizontal = axis === 'horizontal'
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === 'rtl'
    const previous = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
    const next = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
    const index = enabled.findIndex(item => item.id === id)
    if (index < 0) return
    let target: ToggleGroupItem
    switch (event.key) {
      case 'Home': target = enabled[0]; break
      case 'End': target = enabled[enabled.length - 1]; break
      case previous: target = enabled[(index - 1 + enabled.length) % enabled.length]; break
      case next: target = enabled[(index + 1) % enabled.length]; break
      default: return
    }
    event.preventDefault()
    refs.current.get(target.id)?.focus()
  }

  return <div {...props} ref={toolbar.ref} role="group" style={{
    display: 'flex', gap: 'var(--spacing-xs)', flexDirection: axis === 'vertical' ? 'column' : 'row',
    flexWrap: axis === 'horizontal' ? 'wrap' : undefined, alignItems: 'flex-start', ...style,
  }}>
    {items.map(item => <Toggle key={item.id} ref={button => {
      if (button) refs.current.set(item.id, button)
      else refs.current.delete(item.id)
    }} size={size} icon={item.icon} aria-label={item.ariaLabel} disabled={disabled || item.disabled}
      tabIndex={toolbar.toolbarOrientation ? undefined : item.id === tabId ? 0 : -1} pressed={selected.includes(item.id)}
      onFocus={() => setFocusedId(item.id)} onKeyDown={toolbar.toolbarOrientation ? undefined : event => onItemKeyDown(event, item.id)}
      onPressedChange={next => change(item.id, next)}>{item.label}</Toggle>)}
  </div>
}
