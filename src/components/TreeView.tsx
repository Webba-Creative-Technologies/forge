import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  ChevronRight20Regular,
  Folder20Regular,
  Folder20Filled,
  Document20Regular,
  Checkmark12Regular,
  Subtract12Regular
} from '@fluentui/react-icons'
import { useInteractionState } from '../hooks/useInteractionState'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { useOptionalDirection } from './Direction'
import '../styles/tree-view.css'

// TYPES
export interface TreeNode {
  id: string
  label: string
  icon?: ReactNode
  children?: TreeNode[]
  /** Mark a branch whose children will be supplied later. */
  hasChildren?: boolean
  /** Indicates that this branch is fetching children. */
  loading?: boolean
  disabled?: boolean
  data?: unknown
}

// TREE VIEW
export interface TreeViewProps {
  data: TreeNode[]
  defaultExpanded?: string[]
  defaultSelected?: string[]
  defaultChecked?: string[]
  expandedIds?: string[]
  selectedIds?: string[]
  checkedIds?: string[]
  onSelect?: (node: TreeNode) => void
  onSelectionChange?: (selectedIds: string[]) => void
  onExpand?: (nodeId: string, expanded: boolean) => void
  /** Expand a branch when its row is activated. Set false to use the chevron and arrow keys for expansion. */
  expandOnClick?: boolean
  selectable?: boolean
  multiple?: boolean
  checkable?: boolean
  onCheck?: (checkedIds: string[]) => void
  showLines?: boolean
  size?: 'sm' | 'md'
  loading?: boolean
  empty?: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  className?: string
  style?: React.CSSProperties
}

const isBranch = (node: TreeNode) => Boolean(node.hasChildren || node.children?.length)

function visibleNodes(nodes: TreeNode[], expanded: Set<string>) {
  const visible: { node: TreeNode; parent?: string }[] = []
  function visit(items: TreeNode[], parent?: string) {
    for (const node of items) {
      visible.push({ node, parent })
      if (node.children && expanded.has(node.id)) visit(node.children, node.id)
    }
  }
  visit(nodes)
  return visible
}

function checkedStates(nodes: TreeNode[], checked: Set<string>) {
  const states = new Map<string, boolean | 'mixed'>()
  function visit(node: TreeNode): boolean | 'mixed' {
    const children = node.children?.map(child => ({ node: child, state: visit(child) }))
      .filter(child => !child.node.disabled).map(child => child.state)
    const state = children?.length
      ? children.every(child => child === true) ? true : children.some(Boolean) ? 'mixed' : false
      : checked.has(node.id)
    states.set(node.id, state)
    return state
  }
  nodes.forEach(visit)
  return states
}

export function TreeView({
  data,
  defaultExpanded,
  defaultSelected = [],
  defaultChecked = [],
  expandedIds,
  selectedIds,
  checkedIds,
  onSelect,
  onSelectionChange,
  onExpand,
  expandOnClick = true,
  selectable = true,
  multiple = false,
  checkable = false,
  onCheck,
  showLines = true,
  size = 'md',
  loading = false,
  empty,
  'aria-label': ariaLabel = 'Tree',
  'aria-labelledby': ariaLabelledBy,
  className,
  style
}: TreeViewProps) {
  const direction = useOptionalDirection()
  const [localExpanded, setExpanded] = useState(() => new Set(defaultExpanded ?? data.filter(n => n.children?.length).map(n => n.id)))
  const [localSelected, setSelected] = useState(() => new Set(defaultSelected))
  const [localChecked, setChecked] = useState(() => new Set(defaultChecked))
  const expanded = useMemo(() => expandedIds ? new Set(expandedIds) : localExpanded, [expandedIds, localExpanded])
  const selected = useMemo(() => selectedIds ? new Set(selectedIds) : localSelected, [selectedIds, localSelected])
  const checked = useMemo(() => checkedIds ? new Set(checkedIds) : localChecked, [checkedIds, localChecked])
  const checks = useMemo(() => checkable ? checkedStates(data, checked) : null, [checkable, data, checked])
  const visible = useMemo(() => visibleNodes(data, expanded), [data, expanded])
  const elements = useRef(new Map<string, HTMLDivElement>())
  const previous = useRef(visible)
  const focusInTree = useRef(false)
  const [focusedId, setFocusedId] = useState<string>()
  const typeAhead = useRef({ query: '', lastInput: 0 })
  const activeIds = new Set(visible.map(({ node }) => node.id))
  let activeId = focusedId
  while (activeId && !activeIds.has(activeId)) activeId = previous.current.find(({ node }) => node.id === activeId)?.parent
  activeId ??= visible.find(({ node }) => !node.disabled && selectable && selected.has(node.id))?.node.id
    ?? visible.find(({ node }) => !node.disabled && checks?.get(node.id) === true)?.node.id
    ?? visible[0]?.node.id

  useBrowserLayoutEffect(() => {
    if (focusedId && activeId !== focusedId) {
      if (focusInTree.current && activeId) elements.current.get(activeId)?.focus()
      setFocusedId(activeId)
    }
    previous.current = visible
  }, [activeId, focusedId, visible])

  const toggleExpand = (nodeId: string) => {
    const newExpanded = new Set(expanded)
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId)
    } else {
      newExpanded.add(nodeId)
    }
    if (expandedIds === undefined) setExpanded(newExpanded)
    onExpand?.(nodeId, newExpanded.has(nodeId))
  }

  const handleSelect = (node: TreeNode) => {
    if (!selectable || node.disabled) return

    const next = multiple ? new Set(selected) : new Set<string>()
    if (next.has(node.id)) next.delete(node.id)
    else next.add(node.id)
    if (selectedIds === undefined) setSelected(next)
    onSelectionChange?.(Array.from(next))
    onSelect?.(node)
  }

  const handleCheck = (node: TreeNode) => {
    if (node.disabled) return
    const newChecked = new Set(checked)

    const toggleWithChildren = (n: TreeNode, check: boolean) => {
      if (n.disabled) return
      if (check) {
        newChecked.add(n.id)
      } else {
        newChecked.delete(n.id)
      }
      n.children?.forEach(child => toggleWithChildren(child, check))
    }

    const isChecked = checks?.get(node.id) === true
    toggleWithChildren(node, !isChecked)
    const updated = checkedStates(data, newChecked)
    let parentId = visible.find(entry => entry.node.id === node.id)?.parent
    while (parentId) {
      const parent = visible.find(entry => entry.node.id === parentId)
      if (parent?.node.disabled) break
      if (updated.get(parentId) === true) newChecked.add(parentId)
      else newChecked.delete(parentId)
      parentId = parent?.parent
    }

    if (checkedIds === undefined) setChecked(newChecked)
    onCheck?.(Array.from(newChecked))
  }

  function activate(node: TreeNode) {
    if (node.disabled) return
    handleSelect(node)
    if (expandOnClick && isBranch(node)) toggleExpand(node.id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>, node: TreeNode) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    const index = visible.findIndex(entry => entry.node.id === node.id)
    const focus = (id?: string) => { if (id) elements.current.get(id)?.focus() }
    let key = event.key
    if ((key === 'ArrowLeft' || key === 'ArrowRight') && event.currentTarget.matches(':dir(rtl)')) {
      key = key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
    }
    switch (key) {
      case 'ArrowDown': focus(visible[index + 1]?.node.id); break
      case 'ArrowUp': focus(visible[index - 1]?.node.id); break
      case 'Home': focus(visible[0]?.node.id); break
      case 'End': focus(visible[visible.length - 1]?.node.id); break
      case 'ArrowRight':
        if (expanded.has(node.id)) focus(node.children?.[0]?.id)
        else if (isBranch(node) && !node.disabled) toggleExpand(node.id)
        break
      case 'ArrowLeft':
        if (isBranch(node) && expanded.has(node.id) && !node.disabled) toggleExpand(node.id)
        else focus(visible[index]?.parent)
        break
      case 'Enter': activate(node); break
      case ' ': if (checkable) handleCheck(node); else handleSelect(node); break
      default: {
        if (event.key.length !== 1) return
        const current = typeAhead.current
        const now = Date.now()
        const letter = event.key.toLocaleLowerCase()
        const query = now - current.lastInput < 500 ? current.query + letter : letter
        typeAhead.current = { query, lastInput: now }
        const repeated = [...query].every(char => char === letter)
        const start = repeated ? index + 1 : index
        const match = [...visible.slice(start), ...visible.slice(0, start)]
          .find(({ node: item }) => item.label.toLocaleLowerCase().startsWith(repeated ? letter : query))
        focus(match?.node.id)
      }
    }
    event.preventDefault()
  }

  const sizeConfig = {
    sm: { fontSize: '0.8125rem', padding: '0.25rem 0.5rem', iconSize: 16, indent: 16 },
    md: { fontSize: '0.875rem', padding: '0.375rem 0.5rem', iconSize: 18, indent: 20 }
  }

  const config = sizeConfig[size]

  const renderNode = (node: TreeNode, level: number, index: number, siblingCount: number, parentLines: boolean[]) => {
    return (
      <TreeViewNode
        key={node.id}
        node={node}
        level={level}
        index={index}
        siblingCount={siblingCount}
        parentLines={parentLines}
        expanded={expanded}
        checked={checks?.get(node.id) ?? false}
        selected={selected}
        selectable={selectable}
        active={activeId === node.id}
        config={config}
        showLines={showLines}
        checkable={checkable}
        toggleExpand={toggleExpand}
        activate={activate}
        handleKeyDown={handleKeyDown}
        onFocus={() => setFocusedId(node.id)}
        setElement={element => { if (element) elements.current.set(node.id, element); else elements.current.delete(node.id) }}
        handleCheck={handleCheck}
        renderNode={renderNode}
      />
    )
  }

  return (
    <div
      role="tree"
      dir={direction}
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-multiselectable={checkable || (selectable && multiple) || undefined}
      aria-busy={loading || undefined}
      onFocusCapture={() => { focusInTree.current = true }}
      onBlurCapture={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          focusInTree.current = false
          typeAhead.current.query = ''
          setFocusedId(undefined)
        } else if (!event.relatedTarget && event.target.isConnected) {
          focusInTree.current = false
        }
      }}
      className={className}
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        padding: '0.5rem',
        ...style
      }}
    >
      {data.map((node, idx) => renderNode(node, 0, idx, data.length, []))}
      {data.length === 0 && !loading && empty}
    </div>
  )
}

interface TreeViewNodeProps {
  node: TreeNode
  level: number
  index: number
  siblingCount: number
  parentLines: boolean[]
  expanded: Set<string>
  checked: boolean | 'mixed'
  selected: Set<string>
  selectable: boolean
  active: boolean
  config: { fontSize: string; padding: string; iconSize: number; indent: number }
  showLines: boolean
  checkable: boolean
  toggleExpand: (nodeId: string) => void
  activate: (node: TreeNode) => void
  handleKeyDown: (event: KeyboardEvent<HTMLDivElement>, node: TreeNode) => void
  onFocus: () => void
  setElement: (element: HTMLDivElement | null) => void
  handleCheck: (node: TreeNode) => void
  renderNode: (node: TreeNode, level: number, index: number, siblingCount: number, parentLines: boolean[]) => ReactNode
}

function TreeViewNode({
  node, level, index, siblingCount, parentLines, expanded, checked, selected, selectable,
  active, config, showLines, checkable, toggleExpand, activate, handleKeyDown, onFocus,
  setElement, handleCheck, renderNode
}: TreeViewNodeProps) {
  const labelId = useId()
  const hasChildren = isBranch(node)
  const isExpanded = hasChildren && expanded.has(node.id)
  const isSelected = selectable && selected.has(node.id)
  const isLast = index === siblingCount - 1
  const { hovered, bind } = useInteractionState()
  const branchLine = 8 + (level - 1) * config.indent + config.iconSize / 2
  const nextLines = [...parentLines, !isLast]

  return (
    <div
      ref={setElement}
      role="treeitem"
      tabIndex={active ? 0 : -1}
      aria-labelledby={labelId}
      aria-level={level + 1}
      aria-posinset={index + 1}
      aria-setsize={siblingCount}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-disabled={node.disabled || undefined}
      aria-selected={!node.disabled && selectable ? isSelected : undefined}
      aria-checked={!node.disabled && checkable ? checked : undefined}
      aria-busy={node.loading || undefined}
      onKeyDown={event => handleKeyDown(event, node)}
      onFocus={event => {
        if (event.target !== event.currentTarget) return
        onFocus()
      }}
      style={{ outline: 'none' }}
    >
      <div
        data-slot="tree-row"
        onClick={event => {
          event.currentTarget.parentElement?.focus()
          activate(node)
        }}
        onMouseEnter={bind.onMouseEnter}
        onMouseLeave={bind.onMouseLeave}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-xs)',
          padding: config.padding,
          paddingInlineStart: 8 + level * config.indent,
          fontSize: config.fontSize,
          color: node.disabled ? 'var(--text-muted)' : 'var(--text-primary)',
          backgroundColor: isSelected ? 'var(--bg-active)' : hovered && !node.disabled ? 'var(--bg-tertiary)' : 'transparent',
          borderRadius: 'var(--radius-sm)',
          cursor: node.disabled ? 'not-allowed' : 'pointer',
          position: 'relative'
        }}
      >
        {showLines && level > 0 && (
          <>
            {parentLines.slice(1).map((showLine, depth) => showLine && (
              <div key={depth} aria-hidden="true" style={{
                position: 'absolute', insetInlineStart: 8 + depth * config.indent + config.iconSize / 2,
                top: 0, bottom: 0, width: 1, backgroundColor: 'var(--border-subtle)'
              }} />
            ))}
            <div aria-hidden="true" style={{
              position: 'absolute', insetInlineStart: branchLine, top: 0,
              height: isLast ? '50%' : '100%', width: 1, backgroundColor: 'var(--border-subtle)'
            }} />
            <div aria-hidden="true" style={{
              position: 'absolute', insetInlineStart: branchLine, top: '50%', width: config.indent / 2 + 4,
              height: 1, backgroundColor: 'var(--border-subtle)'
            }} />
          </>
        )}
        <span
          data-slot="tree-chevron"
          aria-hidden="true"
          onClick={event => {
            event.stopPropagation()
            if (!hasChildren || node.disabled) return
            event.currentTarget.parentElement?.parentElement?.focus()
            toggleExpand(node.id)
          }}
          style={{
            display: 'grid', placeItems: 'center', flexShrink: 0, width: config.iconSize, height: config.iconSize,
            transform: isExpanded ? 'rotate(90deg)' : undefined,
            visibility: hasChildren ? 'visible' : 'hidden',
            color: 'var(--text-muted)'
          }}
        >
          <ChevronRight20Regular style={{ fontSize: config.iconSize }} />
        </span>
        {checkable && (
          <span
            aria-hidden="true"
            onClick={event => {
              event.stopPropagation()
              if (node.disabled) return
              event.currentTarget.parentElement?.parentElement?.focus()
              handleCheck(node)
            }}
            style={{
              width: 16, height: 16, flexShrink: 0, boxSizing: 'border-box', display: 'grid', placeItems: 'center',
              borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-control)',
              backgroundColor: checked ? 'var(--brand-fill)' : undefined, color: 'var(--brand-on-primary)'
            }}
          >
            {checked === 'mixed' ? <Subtract12Regular /> : checked && <Checkmark12Regular />}
          </span>
        )}
        <span aria-hidden="true" style={{
          display: 'flex', flexShrink: 0,
          color: hasChildren ? isExpanded ? 'var(--warning-text)' : 'var(--text-muted)' : 'var(--text-secondary)'
        }}>
          {node.icon || (hasChildren
            ? isExpanded ? <Folder20Filled style={{ fontSize: config.iconSize }} /> : <Folder20Regular style={{ fontSize: config.iconSize }} />
            : <Document20Regular style={{ fontSize: config.iconSize }} />)}
        </span>
        <span id={labelId} style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{node.label}</span>
      </div>
      {isExpanded && node.children && (
        <div role="group">
          {node.children.map((child, childIndex, siblings) => renderNode(child, level + 1, childIndex, siblings.length, nextLines))}
        </div>
      )}
    </div>
  )
}

export type FileTreeProps = Omit<TreeViewProps, 'showLines' | 'size'>

export function FileTree(props: FileTreeProps) {
  return <TreeView {...props} showLines size="sm" />
}
