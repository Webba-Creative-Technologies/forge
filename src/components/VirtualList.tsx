import { useState, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'

export interface VirtualListRange {
  startIndex: number
  endIndex: number
}

export interface VirtualListProps<T> {
  /** Full array of items. */
  items: T[]
  /** Render a single item. */
  renderItem: (item: T, index: number) => ReactNode
  /**
   * Row height in px. If each row has a different height, pass a function that
   * returns the height for the given index. The returned height also sizes the row.
   */
  itemHeight: number | ((index: number) => number)
  /** Visible viewport height in px. Default `400`. */
  height?: number | string
  /** Extra rows to render above and below the viewport. Default `5`. */
  overscan?: number
  /** Stable key extractor. Falls back to index. */
  keyExtractor?: (item: T, index: number) => string | number
  /** Empty-state fallback when `items` is empty. */
  empty?: ReactNode
  /** Marks the list busy while a request is pending. */
  loading?: boolean
  /** Content shown while loading. Placed after any existing rows. */
  loadingContent?: ReactNode
  /** Error or retry content when the list has no rows, or after existing rows. */
  error?: ReactNode
  /** Receives the visible, inclusive range before overscan. */
  onRangeChange?: (range: VirtualListRange) => void
  'aria-label'?: string
  'aria-labelledby'?: string
  /** Called with the current scroll top in px on every scroll event. */
  onScroll?: (scrollTop: number) => void
  className?: string
  style?: CSSProperties
}

const rowHeight = (height: number) => Number.isFinite(height) && height > 0 ? height : 1

function firstIndex(count: number, include: (index: number) => boolean) {
  let low = 0
  let high = count
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (include(middle)) high = middle
    else low = middle + 1
  }
  return low
}

/**
 * Virtualized list for large datasets. Only rows inside the viewport
 * (plus `overscan`) are mounted. Works with fixed or variable row heights.
 *
 * @example
 *   <VirtualList
 *     items={thousands}
 *     height={600}
 *     itemHeight={48}
 *     renderItem={(row) => <Row key={row.id} row={row} />}
 *   />
 */
export function VirtualList<T>({
  items,
  renderItem,
  itemHeight,
  height = 400,
  overscan = 5,
  keyExtractor,
  empty,
  loading = false,
  loadingContent,
  error,
  onRangeChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  onScroll,
  className,
  style
}: VirtualListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [focusedKey, setFocusedKey] = useState<string | number | null>(null)
  const [viewportHeight, setViewportHeight] = useState<number>(typeof height === 'number' ? height : 400)
  const count = items.length
  const fixedHeight = typeof itemHeight === 'number' ? rowHeight(itemHeight) : undefined
  const offsets = useMemo(() => {
    if (typeof itemHeight === 'number') return null
    const result = [0]
    for (let index = 0; index < count; index++) result.push(result[index] + rowHeight(itemHeight(index)))
    return result
  }, [count, itemHeight])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setViewportHeight(el.clientHeight)
    if (typeof ResizeObserver !== 'function') return
    const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [height])

  const offset = (index: number) => offsets?.[index] ?? index * (fixedHeight ?? 1)
  const fullHeight = offset(count)
  // Loading and retry content can scroll into view below the last row.
  const maxTop = loading || error != null ? fullHeight : fullHeight - viewportHeight
  const top = Math.max(0, Math.min(scrollTop, maxTop))
  const bottom = top + viewportHeight
  const first = fixedHeight ? Math.min(count, Math.floor(top / fixedHeight)) : firstIndex(count, index => offset(index + 1) > top)
  const last = fixedHeight ? Math.min(count, Math.ceil(bottom / fixedHeight)) : firstIndex(count, index => offset(index) >= bottom)
  const edge = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 0
  const start = Math.max(0, first - edge)
  const end = Math.min(count, last + edge)
  const getKey = (item: T, index: number) => keyExtractor?.(item, index) ?? index
  const focusedIndex = useMemo(() => focusedKey === null ? -1 : keyExtractor
    ? items.findIndex((item, index) => keyExtractor(item, index) === focusedKey)
    : Number(focusedKey), [focusedKey, items, keyExtractor])
  const visible = Array.from({ length: end - start }, (_, index) => start + index)
  if (focusedIndex >= 0 && focusedIndex < count) {
    if (focusedIndex < start) visible.unshift(focusedIndex)
    else if (focusedIndex >= end) visible.push(focusedIndex)
  }

  const rangeChange = useRef(onRangeChange)
  rangeChange.current = onRangeChange
  useEffect(() => {
    if (first < last) rangeChange.current?.({ startIndex: first, endIndex: last - 1 })
  }, [first, last, count])

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabelledBy ? undefined : ariaLabel ?? 'Scrollable list'}
      aria-labelledby={ariaLabelledBy}
      aria-busy={loading || undefined}
      tabIndex={0}
      className={className}
      onScroll={(e) => {
        const t = e.currentTarget.scrollTop
        setScrollTop(t)
        onScroll?.(t)
      }}
      style={{
        height,
        overflowY: 'auto',
        position: 'relative',
        ...style
      }}
    >
      <div role="list" style={{ height: fullHeight, position: 'relative' }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusedKey(null)
        }}>
        {visible.map(index => {
          const item = items[index]
          const key = getKey(item, index)
          return (
            <div
              key={key}
              role="listitem"
              aria-posinset={index + 1}
              aria-setsize={count}
              onFocus={() => setFocusedKey(key)}
              style={{
                position: 'absolute',
                top: offset(index),
                left: 0,
                right: 0,
                height: offset(index + 1) - offset(index)
              }}
            >
              {renderItem(item, index)}
            </div>
          )
        })}
      </div>
      {loading ? <div role="status">{loadingContent ?? 'Loading…'}</div> : error ?? (count === 0 ? empty : undefined)}
    </div>
  )
}
