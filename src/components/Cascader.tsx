import { useEffect, useId, useRef, useState, type AriaAttributes, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronRight16Regular, ChevronDown16Regular, ChevronLeft16Regular, Dismiss16Regular, Checkmark16Regular, Search20Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import { Popover, PopoverContent, PopoverTrigger } from './Popover'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import '../styles/cascader.css'

export interface CascaderOption {
  value: string
  label: string
  children?: CascaderOption[]
  disabled?: boolean
  icon?: ReactNode
}

interface CascaderProps extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'> {
  options: CascaderOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[], labels: string[]) => void
  id?: string
  placeholder?: string
  label?: string
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  clearable?: boolean
  searchable?: boolean
  expandTrigger?: 'click' | 'hover'
  displayFormat?: 'path' | 'label'
  className?: string
  style?: CSSProperties
}

function resolvePath(options: CascaderOption[], values: string[], browsing = false) {
  const path: CascaderOption[] = []
  for (const value of values) {
    const option = options.find(item => item.value === value)
    if (!option || (browsing && (option.disabled || !option.children?.length))) break
    path.push(option)
    options = option.children ?? []
  }
  return path
}

function searchPaths(options: CascaderOption[], query: string, ancestors: CascaderOption[] = []): CascaderOption[][] {
  return options.flatMap(option => {
    const path = [...ancestors, option]
    if (option.children?.length) return searchPaths(option.children, query, path)
    return path.map(item => item.label).join(' / ').toLocaleLowerCase().includes(query) ? [path] : []
  })
}

type FocusTarget = { level: number; value?: string; last?: boolean }

export function Cascader({
  options, value, defaultValue = [], onChange, id, placeholder = 'Select...', label, error, hint, required,
  disabled, clearable = true, searchable = false, expandTrigger = 'click', displayFormat = 'path',
  className, style, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
}: CascaderProps) {
  const fieldId = useId()
  const triggerId = id ?? fieldId
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const lastPanelFocus = useRef<HTMLElement | null>(null)
  const initialFocus = useRef<HTMLElement | null>(null)
  const pendingFocus = useRef<FocusTarget | null>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [branch, setBranch] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const committed = value ?? uncontrolled
  const resolved = resolvePath(options, committed)
  const selected = resolved.length === committed.length ? resolved : []
  const ancestors = resolvePath(options, branch, true)
  const levels = [options, ...ancestors.map(item => item.children!)]
  const query = search.trim().toLocaleLowerCase()
  const results = query ? searchPaths(options, query) : []
  const selection = selected.map(option => option.label)
  const display = (displayFormat === 'label' ? selection[selection.length - 1] : selection.join(' / ')) || placeholder
  const selectionKey = JSON.stringify(committed)
  const previousSelection = useRef(selectionKey)
  const activeLevel = ancestors.length

  function focusOption({ level, value: preferred, last }: FocusTarget) {
    const buttons = panel.current?.querySelectorAll<HTMLButtonElement>(`[data-cascader-level="${level}"] button[data-option]:enabled`)
    const items = Array.from(buttons ?? [])
    const target = items.find(item => item.dataset.option === preferred) ?? (last ? items[items.length - 1] : items[0])
    if (!target && level === -2) return
    initialFocus.current = target ?? panel.current
    initialFocus.current?.focus({ preventScroll: true })
    if (!target) return
    const list = target.parentElement!
    const columns = list.parentElement!
    const row = target.getBoundingClientRect()
    const bounds = list.getBoundingClientRect()
    const clip = columns.getBoundingClientRect()
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom
    if (row.left < clip.left) columns.scrollLeft += row.left - clip.left
    else if (row.right > clip.right) columns.scrollLeft += row.right - clip.right
  }

  useBrowserLayoutEffect(() => {
    if (!open || !panel.current) return
    // Replacing a branch can remove the focused option without firing a blur event.
    if (!pendingFocus.current && lastPanelFocus.current && !lastPanelFocus.current.isConnected
      && panel.current.ownerDocument.activeElement === panel.current.ownerDocument.body) {
      pendingFocus.current = { level: query ? -2 : activeLevel }
    }
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    if (target.level === -1 && searchInput.current) {
      initialFocus.current = searchInput.current
      searchInput.current.focus({ preventScroll: true })
    } else focusOption(target)
  })

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  useBrowserLayoutEffect(() => {
    if (previousSelection.current !== selectionKey && open) {
      const next = resolvePath(options, committed, true).map(item => item.value)
      if (!query) pendingFocus.current = { level: next.length, value: committed[next.length] }
      setBranch(next)
    }
    previousSelection.current = selectionKey
  }, [selectionKey, open, options, committed])

  function changeOpen(next: boolean) {
    if (disabled && next) return
    if (next) {
      const initial = resolvePath(options, committed, true).map(item => item.value)
      setBranch(initial)
      pendingFocus.current = { level: searchable ? -1 : initial.length, value: committed[initial.length] }
    }
    lastPanelFocus.current = null
    setSearch('')
    setOpen(next)
  }

  function close() {
    changeOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function commit(path: CascaderOption[]) {
    if (disabled || path.some(option => option.disabled)) return
    const values = path.map(item => item.value)
    if (value === undefined) setUncontrolled(values)
    onChange?.(values, path.map(item => item.label))
    close()
  }

  function expand(path: CascaderOption[], moveFocus: boolean) {
    const next = path.map(item => item.value)
    if (moveFocus) pendingFocus.current = { level: path.length }
    setBranch(next)
  }

  function back(level = activeLevel) {
    if (!level) return
    pendingFocus.current = { level: level - 1, value: ancestors[level - 1].value }
    setBranch(ancestors.slice(0, level - 1).map(item => item.value))
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    const target = event.target as HTMLElement
    if (target === searchInput.current) {
      if (event.key === 'Enter') {
        event.preventDefault()
        const first = results.find(path => path.every(item => !item.disabled))
        if (first) commit(first)
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        focusOption({ level: query ? -2 : activeLevel, last: event.key === 'ArrowUp' })
      }
      return
    }
    const list = target.closest<HTMLElement>('[data-cascader-level]')
    if (!list) return
    const level = Number(list.dataset.cascaderLevel)
    const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('button[data-option]:enabled'))
    const index = buttons.indexOf(target as HTMLButtonElement)
    const rtl = getComputedStyle(list).direction === 'rtl'
    let next: HTMLButtonElement | undefined
    switch (event.key) {
      case 'ArrowDown': next = buttons[(index + 1) % buttons.length]; break
      case 'ArrowUp': next = buttons[(index - 1 + buttons.length) % buttons.length]; break
      case 'Home': next = buttons[0]; break
      case 'End': next = buttons[buttons.length - 1]; break
      default:
        if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') && target.hasAttribute('aria-expanded')) target.click()
        else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') && level > 0) back(level)
        else return
    }
    event.preventDefault()
    next?.focus()
  }

  const description = [describedBy, (error || hint) && fieldId + '-hint', required && fieldId + '-required'].filter(Boolean).join(' ') || undefined
  return <div className={className} style={style} data-forge-part="cascader">
    {label && <label htmlFor={triggerId} id={fieldId + '-label'}>{label}{required && <span aria-hidden="true"> *</span>}</label>}
    {required && <span hidden id={fieldId + '-required'}>Required.</span>}
    <div className="forge-cascader-field">
      <Popover open={open && !disabled} onOpenChange={changeOpen} closeOnScroll={false}
        ariaLabel={ariaLabel || label || placeholder} aria-labelledby={labelledBy} initialFocusRef={initialFocus}>
        <PopoverTrigger style={{ display: 'flex' }}>
          <button type="button" className="forge-cascader-trigger" ref={trigger} id={triggerId}
            disabled={disabled} aria-invalid={!!error || undefined} aria-describedby={description}
            aria-label={ariaLabel && selection.length && ariaLabel !== display ? ariaLabel + ', ' + display : ariaLabel}
            aria-labelledby={labelledBy || label && !ariaLabel ? [labelledBy || fieldId + '-label', fieldId + '-value'].join(' ') : undefined}
            data-clearable={clearable && selected.length > 0 || undefined}
            onKeyDown={event => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                if (open) focusOption({ level: activeLevel, last: event.key === 'ArrowUp' })
                else changeOpen(true)
              }
            }}>
            <span id={fieldId + '-value'}>{display}</span><ChevronDown16Regular aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent ref={panel} width="auto" align="start" data-forge-part="cascader-panel"
          style={{ padding: 0, width: `min(var(--cascader-mobile-width, ${query ? 320 : Math.max(168 * levels.length + 2, Math.min(320, trigger.current?.offsetWidth ?? 0))}px), calc(100vw - 16px))` }}
          container={trigger.current?.closest<HTMLElement>('[role="dialog"]')}
          onFocusCapture={event => { lastPanelFocus.current = event.target as HTMLElement }} onKeyDown={handleKeys}>
          {searchable && <div className="forge-cascader-search"><Search20Regular aria-hidden="true" />
            <input ref={searchInput} aria-label="Search options" placeholder="Search..." value={search}
              onChange={event => setSearch(event.target.value)} />
          </div>}
          {!query && activeLevel > 0 && <div className="forge-cascader-back">
            <button type="button" aria-label="Back" onClick={() => back()}><ChevronLeft16Regular aria-hidden="true" />Back</button>
            <span>{ancestors.map(option => option.label).join(' / ')}</span>
          </div>}
          <div className="forge-cascader-columns">
            {query ? <div data-cascader-level="-2" data-current="">
              {results.map(path => {
                const keys = path.map(item => item.value)
                return <button type="button" key={JSON.stringify(keys)} data-option={JSON.stringify(keys)}
                  disabled={path.some(item => item.disabled)} onClick={() => commit(path)}>{path.map(item => item.label).join(' / ')}</button>
              })}
              {!results.length && <div role="status">No results</div>}
            </div> : levels.map((items, level) => <div key={JSON.stringify(ancestors.slice(0, level).map(item => item.value))}
              data-cascader-level={level} data-current={level === activeLevel ? '' : undefined}>
              {items.map(option => {
                const path = [...ancestors.slice(0, level), option]
                const parent = !!option.children?.length
                const expanded = parent && ancestors[level]?.value === option.value
                const chosen = !parent && selected.length === path.length && path.every((item, index) => item.value === selected[index].value)
                return <button key={option.value} type="button" data-option={option.value} disabled={option.disabled}
                  aria-expanded={parent ? expanded : undefined} aria-current={chosen || undefined}
                  onMouseEnter={() => {
                    if (expandTrigger !== 'hover' || option.disabled || !matchMedia('(min-width: 640px) and (hover: hover)').matches) return
                    if (parent) expand(path, false)
                    else if (level < activeLevel) expand(path.slice(0, -1), false)
                  }}
                  onClick={() => parent ? expand(path, true) : commit(path)}>
                  {option.icon && <span aria-hidden="true">{option.icon}</span>}
                  <span>{option.label}</span>
                  {parent ? <ChevronRight16Regular aria-hidden="true" /> : chosen && <Checkmark16Regular aria-hidden="true" />}
                </button>
              })}
            </div>)}
          </div>
        </PopoverContent>
      </Popover>
      {clearable && selected.length > 0 && <Button variant="ghost" className="forge-cascader-clear" type="button" aria-label="Clear selection"
        disabled={disabled} size="icon-xs" icon={<Dismiss16Regular />} onClick={() => commit([])} />}
    </div>
    {(error || hint) && <p id={fieldId + '-hint'} data-error={!!error || undefined}>{error || hint}</p>}
  </div>
}
