import { ResizableGrip } from './ResizableGrip'
import {
  Children,
  Fragment,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

type Orientation = 'horizontal' | 'vertical'
type Bounds = { min: number; max: number }

export interface ResizablePanelGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Axis along which the panels are arranged. @default 'horizontal' */
  orientation?: Orientation
  /** Controlled panel sizes, in percentages in panel order. */
  sizes?: readonly number[]
  /** Initial percentages for an uncontrolled group. Defaults to equal sizes. */
  defaultSizes?: readonly number[]
  onSizesChange?: (sizes: number[]) => void
  /** Percentage points moved per arrow press. @default 5 */
  keyboardStep?: number
}

export interface ResizablePanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Smallest allowed share of the panel area. @default 0 */
  minSize?: number
  /** Largest allowed share of the panel area. @default 100 */
  maxSize?: number
}

export interface ResizableHandleProps extends HTMLAttributes<HTMLDivElement> {
  withHandle?: boolean
  disabled?: boolean
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)
const percent = (value: number | undefined, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? clamp(value, 0, 100) : fallback

function resolveBounds(panels: ReactElement<ResizablePanelProps>[]): Bounds[] {
  const minima = panels.map(panel => percent(panel.props.minSize, 0))
  const maxima = panels.map((panel, index) => Math.max(minima[index], percent(panel.props.maxSize, 100)))
  const minTotal = sum(minima)
  const maxTotal = sum(maxima)
  // Conflicting constraints still need to produce a layout that fills the group.
  return minima.map((min, index) => ({
    min: minTotal > 100 ? (min / minTotal) * 100 : min,
    max: maxTotal < 100
      ? maxima[index] + (100 - maxima[index]) * (100 - maxTotal) / (panels.length * 100 - maxTotal)
      : maxima[index],
  }))
}

function fitSizes(values: readonly number[] | undefined, bounds: Bounds[]) {
  if (!bounds.length) return []
  const weights = bounds.map((_, index) => percent(values?.[index], 0))
  const total = sum(weights)
  const fitted = bounds.map(({ min, max }, index) =>
    clamp(total ? weights[index] * 100 / total : 100 / bounds.length, min, max))
  const remainder = 100 - sum(fitted)
  const capacity = bounds.map(({ min, max }, index) => remainder >= 0 ? max - fitted[index] : fitted[index] - min)
  const available = sum(capacity)
  return available ? fitted.map((value, index) => value + capacity[index] * remainder / available) : fitted
}

function splitBounds(index: number, sizes: readonly number[], bounds: Bounds[]): Bounds {
  const total = sizes[index] + sizes[index + 1]
  const first = bounds[index]
  const second = bounds[index + 1]
  const min = Math.max(first.min, total - second.max)
  return { min, max: Math.max(min, Math.min(first.max, total - second.min)) }
}

type Panel = { id: string; collapsed: boolean }
type Handle = {
  primary: ResizablePanelProps & { id: string }
  min: number
  max: number
  value: number
  change: (value: number) => void
  orientation: Orientation
  step: number
}

const PanelContext = createContext<Panel | null>(null)
const HandleContext = createContext<Handle | null>(null)

function collectChildren(children: ReactNode, prefix = ''): ReactElement[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement(child)) return []
    const key = `${prefix}${child.key}/`
    if (child.type === Fragment) return collectChildren((child.props as { children?: ReactNode }).children, key)
    return [cloneElement(child, { key })]
  })
}

export const ResizablePanelGroup = forwardRef<HTMLDivElement, ResizablePanelGroupProps>(function ResizablePanelGroup({
  orientation = 'horizontal',
  sizes,
  defaultSizes,
  onSizesChange,
  keyboardStep = 5,
  children,
  style,
  ...props
}, forwardedRef) {
  const id = useId()
  const layout = collectChildren(children).filter(child => child.type === ResizablePanel || child.type === ResizableHandle)
  const panels = layout.filter(child => child.type === ResizablePanel) as ReactElement<ResizablePanelProps>[]
  const bounds = resolveBounds(panels)
  const [localSizes, setLocalSizes] = useState<ReadonlyMap<string | null, number>>(() =>
    new Map(panels.map((panel, index) => [panel.key, defaultSizes?.[index] ?? 100 / panels.length])))
  const requestedSizes = sizes ?? panels.map(panel => localSizes.get(panel.key) ?? 100 / panels.length)
  const resolvedSizes = fitSizes(requestedSizes, bounds)
  const currentSizes = useRef(resolvedSizes)
  useBrowserLayoutEffect(() => {
    currentSizes.current = resolvedSizes
  })

  function resize(index: number, requested: number) {
    const current = currentSizes.current
    const { min, max } = splitBounds(index, current, bounds)
    const value = clamp(requested, min, max)
    const delta = value - current[index]
    if (Math.abs(delta) < 0.000001) return
    const next = current.slice()
    next[index] = value
    next[index + 1] -= delta
    if (sizes === undefined) {
      currentSizes.current = next
      setLocalSizes(new Map(panels.map((panel, panelIndex) => [panel.key, next[panelIndex]])))
    }
    onSizesChange?.(next)
  }

  const tracks: string[] = []
  let index = -1
  const slots = layout.map((child, slot) => {
    if (child.type === ResizablePanel) {
      index += 1
      tracks.push(`minmax(0, ${resolvedSizes[index]}fr)`)
      return (
        <PanelContext.Provider key={child.key} value={{ id: child.props.id ?? `${id}-panel-${index}`, collapsed: resolvedSizes[index] <= 0 }}>
          {child}
        </PanelContext.Provider>
      )
    }
    if (layout[slot - 1]?.type !== ResizablePanel || layout[slot + 1]?.type !== ResizablePanel) return null
    const primary = panels[index].props
    const dividerIndex = index
    tracks.push('auto')
    return (
      <HandleContext.Provider key={child.key} value={{
        primary: { ...primary, id: primary.id ?? `${id}-panel-${index}` },
        ...splitBounds(index, resolvedSizes, bounds),
        value: resolvedSizes[index],
        change: value => resize(dividerIndex, value),
        orientation,
        step: percent(keyboardStep, 5) || 5,
      }}>
        {child}
      </HandleContext.Provider>
    )
  })
  const columns = orientation === 'horizontal'
  return (
    <div {...props} ref={forwardedRef} style={{
      display: 'grid',
      gridTemplateColumns: columns ? tracks.join(' ') : 'minmax(0, 1fr)',
      gridTemplateRows: columns ? 'minmax(0, 1fr)' : tracks.join(' '),
      minWidth: 0,
      minHeight: 0,
      ...style,
    }}>
      {slots}
    </div>
  )
})

export const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(function ResizablePanel({
  id, minSize: _minSize, maxSize: _maxSize, style, ...props
}, ref) {
  const panel = useContext(PanelContext)
  return <div {...props} ref={ref} id={id ?? panel?.id} data-forge-resizable-panel
    style={{ minWidth: 0, minHeight: 0, overflow: 'auto', ...style, ...(panel?.collapsed && { visibility: 'hidden' }) }} />
})

function axisSign(element: HTMLDivElement, columns: boolean) {
  const group = element.parentElement ?? element
  return columns && getComputedStyle(group).direction === 'rtl' ? -1 : 1
}

function panelExtent(element: HTMLDivElement, columns: boolean) {
  const siblings = Array.from(element.parentElement?.children ?? [])
  return sum(siblings.filter(child => child.hasAttribute('data-forge-resizable-panel')).map(child => {
    const rect = child.getBoundingClientRect()
    return columns ? rect.width : rect.height
  }))
}

type Drag = { pointerId: number; position: number; value: number; scale: number }

export const ResizableHandle = forwardRef<HTMLDivElement, ResizableHandleProps>(function ResizableHandle({
  disabled = false,
  withHandle = false,
  children,
  style,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}, ref) {
  const handle = useContext(HandleContext)
  const drag = useRef<Drag | null>(null)
  const lastOpenSize = useRef<number | null>(null)
  const [active, setActive] = useState(false)
  const columns = handle?.orientation !== 'vertical'
  const locked = disabled || !handle || handle.max - handle.min < 0.000001

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (!handle || locked || event.defaultPrevented) return
    const { key } = event
    const backward = columns ? 'ArrowLeft' : 'ArrowUp'
    const forward = columns ? 'ArrowRight' : 'ArrowDown'
    let next: number
    if (key === backward || key === forward) {
      next = handle.value + (key === forward ? 1 : -1) * axisSign(event.currentTarget, columns) * handle.step
    } else if (key === 'Home' || key === 'End') {
      next = key === 'Home' ? handle.min : handle.max
    } else if (key === 'Enter' && handle.min === 0) {
      if (handle.value > 0) {
        lastOpenSize.current = handle.value
        next = 0
      } else {
        next = lastOpenSize.current ?? handle.max / 2
      }
    } else {
      return
    }
    event.preventDefault()
    handle.change(next)
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    onPointerDown?.(event)
    if (!handle || locked || event.defaultPrevented || !event.isPrimary || event.button !== 0) return
    const extent = panelExtent(event.currentTarget, columns)
    if (extent <= 0) return
    drag.current = {
      pointerId: event.pointerId,
      position: columns ? event.clientX : event.clientY,
      value: handle.value,
      scale: axisSign(event.currentTarget, columns) * 100 / extent,
    }
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    setActive(true)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    const session = drag.current
    if (!handle || locked || event.defaultPrevented || session?.pointerId !== event.pointerId) return
    const position = columns ? event.clientX : event.clientY
    handle.change(session.value + (position - session.position) * session.scale)
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    setActive(false)
  }

  return (
    <div {...props} ref={ref} role="separator" tabIndex={locked ? -1 : props.tabIndex ?? 0}
      aria-orientation={columns ? 'vertical' : 'horizontal'}
      aria-controls={handle?.primary.id}
      aria-label={label ?? handle?.primary['aria-label'] ?? 'Resize panel'}
      aria-labelledby={labelledBy ?? (label ? undefined : handle?.primary['aria-labelledby'])}
      aria-valuemin={handle ? Number(handle.min.toFixed(2)) : undefined}
      aria-valuemax={handle ? Number(handle.max.toFixed(2)) : undefined}
      aria-valuenow={handle ? Number(handle.value.toFixed(2)) : undefined}
      aria-disabled={locked || undefined}
      onKeyDown={keyDown}
      onPointerDown={beginDrag}
      onPointerMove={moveDrag}
      onPointerUp={event => { endDrag(event); onPointerUp?.(event) }}
      onPointerCancel={event => { endDrag(event); onPointerCancel?.(event) }}
      onLostPointerCapture={event => { endDrag(event); onLostPointerCapture?.(event) }}
      style={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        inlineSize: columns ? 'max(24px, var(--spacing-lg))' : undefined,
        blockSize: columns ? undefined : 'max(24px, var(--spacing-lg))',
        cursor: locked ? 'default' : columns ? 'col-resize' : 'row-resize',
        outlineColor: 'var(--focus-ring)',
        outlineOffset: -2,
        touchAction: locked ? undefined : 'none',
        userSelect: 'none',
        ...style,
      }}>
      {children ?? <span aria-hidden="true" style={{
        inlineSize: columns ? 0 : '100%',
        blockSize: columns ? '100%' : 0,
        [columns ? 'borderInlineStart' : 'borderBlockStart']: `2px solid ${active && !locked ? 'var(--focus-ring)' : 'var(--border-control)'}`,
        pointerEvents: 'none',
      }} />}
      {withHandle && <ResizableGrip />}
    </div>
  )
})
