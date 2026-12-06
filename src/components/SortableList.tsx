import { useId, useState, useRef, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ArrowDown16Regular, ArrowUp16Regular, ReOrderDotsVertical16Regular, Dismiss16Regular } from '@fluentui/react-icons'
import { Text } from './Typography'
import { Button } from './Button'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

// TYPES
export interface SortableItem {
  id: string
  content: ReactNode
  label?: string
  disabled?: boolean
}

const visuallyHidden: React.CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap'
}

export interface SortableListProps {
  items: SortableItem[]
  onReorder: (items: SortableItem[]) => void
  onRemove?: (id: string) => void
  renderItem?: (item: SortableItem, index: number) => ReactNode
  handle?: boolean
  removable?: boolean
  /** Show separate move buttons for pointer and touch users. */
  showMoveButtons?: boolean
  disabled?: boolean
  gap?: number
  'aria-label'?: string
  'aria-labelledby'?: string
  className?: string
  style?: React.CSSProperties
}

export function SortableList({
  items,
  onReorder,
  onRemove,
  renderItem,
  handle = true,
  removable = false,
  showMoveButtons = false,
  disabled = false,
  gap = 8,
  'aria-label': ariaLabel = 'Sortable list',
  'aria-labelledby': ariaLabelledBy,
  className,
  style
}: SortableListProps) {
  const [dragId, setDragId] = useState<string>()
  const [drop, setDrop] = useState<{ id: string; after: boolean }>()
  const [announcement, setAnnouncement] = useState('')
  const instructionsId = useId()
  const elements = useRef(new Map<string, HTMLElement>())
  const pending = useRef<{ source: HTMLElement; moved?: string; replacement?: string; previousIndex: number }>()
  const listRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ pointer: number; id: string; x: number; y: number; active: boolean }>()

  useBrowserLayoutEffect(() => {
    const request = pending.current
    const list = listRef.current
    if (!request || !list) return
    if (request.moved !== undefined) {
      const index = items.findIndex(item => item.id === request.moved)
      if (index === request.previousIndex) return
      if (index >= 0) setAnnouncement(`${itemLabel(items[index], index)} moved to position ${index + 1} of ${items.length}.`)
    } else if (request.source.isConnected) return

    pending.current = undefined
    const document = list.ownerDocument
    if (document.activeElement === request.source || document.activeElement === document.body) {
      const target = elements.current.get(request.moved ?? request.replacement ?? '')
      const nextFocus = target ?? list
      nextFocus.focus()
    }
  }, [items])

  function itemLabel(item: SortableItem, index: number) {
    return item.label ?? (typeof item.content === 'string' ? item.content : `Item ${index + 1}`)
  }

  function move(id: string, index: number, source?: HTMLElement) {
    const from = items.findIndex(item => item.id === id)
    if (from < 0 || disabled || items[from].disabled || from === index || index < 0 || index >= items.length) return
    const next = [...items]
    const [item] = next.splice(from, 1)
    next.splice(index, 0, item)
    if (source) pending.current = { source, moved: id, previousIndex: from }
    onReorder(next)
  }

  function remove(id: string, index: number, source: HTMLElement) {
    const replacement = [...items.slice(index + 1), ...items.slice(0, index).reverse()].find(item => !item.disabled)
    pending.current = { source, replacement: replacement?.id, previousIndex: index }
    onRemove?.(id)
  }

  function startDrag(event: DragEvent, item: SortableItem) {
    if (disabled || item.disabled || gesture.current) {
      event.preventDefault()
      return
    }
    setDragId(item.id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', item.id)
  }

  function stopDrag() {
    setDragId(undefined)
    setDrop(undefined)
  }

  function getDrop(hit: Element | null, y: number) {
    const list = listRef.current
    if (!list || !hit) return
    if (hit !== list) {
      const row = hit.closest<HTMLElement>('[data-sortable-id]')
      if (row?.parentElement !== list) return
      const bounds = row.getBoundingClientRect()
      return { id: row.dataset.sortableId!, after: y > bounds.top + bounds.height / 2 }
    }

    // The flex gap itself receives the drop when the pointer is over the insertion line.
    let previous: HTMLElement | undefined
    for (const row of Array.from(list.children) as HTMLElement[]) {
      const top = row.getBoundingClientRect().top
      if (y < top) {
        if (!previous) return
        const bottom = previous.getBoundingClientRect().bottom
        if (y < bottom) return
        return y - bottom < top - y
          ? { id: previous.dataset.sortableId!, after: true }
          : { id: row.dataset.sortableId!, after: false }
      }
      previous = row
    }
  }

  function commitDrop(id: string, target: { id: string; after: boolean }) {
    const from = items.findIndex(item => item.id === id)
    const to = items.findIndex(item => item.id === target.id)
    if (from >= 0 && to >= 0 && from !== to) move(id, to + Number(target.after) - Number(from < to))
  }

  function touchTarget(event: PointerEvent<HTMLElement>) {
    const hit = event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY)
    return getDrop(hit, event.clientY)
  }

  function pointerHandlers(item: SortableItem) {
    return {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.pointerType === 'mouse' || !event.isPrimary || event.button !== 0 || disabled || item.disabled) return
        gesture.current = { pointer: event.pointerId, id: item.id, x: event.clientX, y: event.clientY, active: false }
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const drag = gesture.current
        if (!drag || drag.pointer !== event.pointerId) return
        if (!drag.active) {
          if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return
          drag.active = true
          setDragId(drag.id)
        }
        setDrop(touchTarget(event))
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        const drag = gesture.current
        if (!drag || drag.pointer !== event.pointerId) return
        const target = touchTarget(event)
        if (drag.active && target) commitDrop(drag.id, target)
        gesture.current = undefined
        stopDrag()
      },
      onLostPointerCapture(event: PointerEvent<HTMLElement>) {
        if (gesture.current?.pointer !== event.pointerId) return
        gesture.current = undefined
        stopDrag()
      },
    }
  }

  function handleKey(event: KeyboardEvent<HTMLElement>, item: SortableItem, index: number) {
    if (disabled || item.disabled || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
    const positions: Record<string, number> = {
      ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: items.length - 1
    }
    const target = positions[event.key]
    if (target === undefined) return
    event.preventDefault()
    move(item.id, target, event.currentTarget)
  }

  return (
    <>
      <span id={instructionsId} style={visuallyHidden}>Use Up and Down Arrow to move an item, or Home and End to move it to either end.</span>
      <div
        ref={listRef}
        role="list"
        aria-label={ariaLabelledBy ? undefined : ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        className={className}
        onDragEnd={stopDrag}
        onDragOver={event => {
          if (dragId === undefined || gesture.current) return
          const target = getDrop(event.target as Element, event.clientY)
          setDrop(target)
          if (!target) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
        }}
        onDragLeave={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDrop(undefined)
        }}
        onDrop={event => {
          if (dragId === undefined || gesture.current) return
          const target = getDrop(event.target as Element, event.clientY)
          if (target) {
            event.preventDefault()
            event.stopPropagation()
            commitDrop(dragId, target)
          }
          stopDrag()
        }}
        style={{ display: 'flex', flexDirection: 'column', gap, ...style }}
      >
        {items.map((item, index) => {
          const label = itemLabel(item, index)
          const isDisabled = disabled || item.disabled
          const isDragging = dragId === item.id
          const keyboardTarget = {
            tabIndex: isDisabled ? undefined : 0,
            'aria-describedby': isDisabled ? undefined : instructionsId,
            onKeyDown: (event: KeyboardEvent<HTMLElement>) => handleKey(event, item, index),
            ref: (element: HTMLElement | null) => {
              if (element) elements.current.set(item.id, element)
              else elements.current.delete(item.id)
            }
          }
          return (
            <div
              key={item.id}
              role="listitem"
              data-sortable-id={item.id}
              aria-label={handle ? undefined : label}
              aria-disabled={isDisabled || undefined}
              {...(!handle ? keyboardTarget : {})}
              draggable={!handle && !isDisabled}
              onDragStart={event => { if (!handle && event.target === event.currentTarget) startDrag(event, item) }}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)',
                padding: 'var(--spacing-sm) var(--spacing-md)', position: 'relative',
                backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)', opacity: isDragging || isDisabled ? 0.5 : 1,
                cursor: isDisabled ? 'not-allowed' : handle ? 'default' : 'grab'
              }}
            >
              {drop?.id === item.id && !isDragging && (
                <span aria-hidden="true" style={{
                  position: 'absolute', insetInline: 0, height: 3,
                  top: drop.after ? undefined : -3, bottom: drop.after ? -3 : undefined,
                  backgroundColor: 'var(--brand-primary)', borderRadius: 'var(--radius-xs)', pointerEvents: 'none'
                }} />
              )}
              {handle && (
                <div
                  {...keyboardTarget}
                  {...pointerHandlers(item)}
                  role="group"
                  aria-label={`Reorder ${label}`}
                  draggable={!isDisabled}
                  onDragStart={event => startDrag(event, item)}
                  style={{ display: 'grid', placeItems: 'center', minWidth: 28, minHeight: 28, flexShrink: 0, touchAction: isDisabled ? undefined : 'none', color: 'var(--text-muted)', cursor: isDisabled ? 'not-allowed' : 'grab' }}
                >
                  <ReOrderDotsVertical16Regular aria-hidden="true" />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                {renderItem ? renderItem(item, index) : item.content}
              </div>
              {showMoveButtons && (
                <>
                  <Button type="button" size="icon-xs" variant="ghost" aria-label={`Move ${label} up`} disabled={isDisabled || index === 0}
                    onClick={event => move(item.id, index - 1, event.currentTarget)}>
                    <ArrowUp16Regular aria-hidden="true" />
                  </Button>
                  <Button type="button" size="icon-xs" variant="ghost" aria-label={`Move ${label} down`} disabled={isDisabled || index === items.length - 1}
                    onClick={event => move(item.id, index + 1, event.currentTarget)}>
                    <ArrowDown16Regular aria-hidden="true" />
                  </Button>
                </>
              )}
              {removable && onRemove && (
                <Button type="button" size="icon-xs" variant="ghost" aria-label={`Remove ${label}`} disabled={isDisabled}
                  onClick={event => remove(item.id, index, event.currentTarget)}>
                  <Dismiss16Regular aria-hidden="true" />
                </Button>
              )}
            </div>
          )
        })}
      </div>
      <span role="status" style={visuallyHidden}>{announcement}</span>
    </>
  )
}

export interface SimpleSortableListProps {
  items: string[]
  onReorder: (items: string[]) => void
  onRemove?: (index: number) => void
  removable?: boolean
  disabled?: boolean
  showMoveButtons?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  className?: string
  style?: React.CSSProperties
}

export function SimpleSortableList({ items, onReorder, onRemove, ...props }: SimpleSortableListProps) {
  const occurrences = new Map<string, number>()
  const values = new Map<string, { text: string; index: number }>()
  const sortableItems = items.map((item, index) => {
    const occurrence = occurrences.get(item) ?? 0
    occurrences.set(item, occurrence + 1)
    const id = JSON.stringify([item, occurrence])
    values.set(id, { text: item, index })
    return { id, label: item, content: <Text size="sm">{item}</Text> }
  })
  return (
    <SortableList
      {...props}
      items={sortableItems}
      onReorder={next => onReorder(next.map(item => values.get(item.id)!.text))}
      onRemove={onRemove ? id => onRemove(values.get(id)!.index) : undefined}
    />
  )
}
