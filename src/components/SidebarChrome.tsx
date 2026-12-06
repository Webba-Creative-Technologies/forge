import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronUpDown16Regular, Search20Regular } from '@fluentui/react-icons'
import { Avatar } from './Avatar'
import { Command, CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from './Command'
import { DropdownMenu } from './Dropdown'
import { SidebarAccountMenu, type SidebarAccountMenuProps } from './SidebarAccountMenu'
import { SidebarFooter, SidebarMenuButton } from './Sidebar'
import { Text } from './Typography'

export interface SidebarSearchConfig {
  items: { id: string; label: string; icon?: ReactNode }[]
  onSelect: (id: string) => void
  title?: string
  inputLabel?: string
}

export interface SidebarTeamSwitcherConfig {
  teams: { name: string; plan?: string; logo?: ReactNode }[]
  value: string
  onChange: (name: string) => void
  onAdd?: () => void
  label?: string
}

export function SidebarTeamSwitcher({ config, compact }: { config: SidebarTeamSwitcherConfig; compact: boolean }) {
  const { teams, value, onChange, onAdd, label = 'Switch team' } = config
  const selected = teams.find(team => team.name === value) ?? teams[0]
  if (!selected) return null
  return <DropdownMenu fullWidth={!compact} trigger={
    <SidebarMenuButton size="lg" data-sidebar-team="" data-compact={compact || undefined} aria-label={label + ', ' + selected.name}>
      {selected.logo || <Avatar name={selected.name} size={compact ? 'xs' : 'sm'} showTooltip={false} />}
      {!compact && <>
        <span className="forge-sidebar-account-details">
          <Text size="sm" weight="semibold" truncate>{selected.name}</Text>
          {selected.plan && <Text size="xs" truncate>{selected.plan}</Text>}
        </span>
        <ChevronUpDown16Regular aria-hidden="true" />
      </>}
    </SidebarMenuButton>
  } categories={[
    { label: 'Teams', items: teams.map(team => ({ id: team.name, label: team.name, onClick: () => onChange(team.name) })) },
    ...(onAdd ? [{ label: '', items: [{ id: 'add', label: 'Add team', onClick: onAdd }] }] : []),
  ]} />
}

interface SidebarSearchProps {
  config?: SidebarSearchConfig
  compact?: boolean
  placeholder?: string
  shortcut?: string
  onSearchClick?: () => void
}
export function SidebarSearch({ config, compact = false, placeholder = 'Search...', shortcut = 'Ctrl+K', onSearchClick }: SidebarSearchProps) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const title = config?.title || 'Search workspace'
  useEffect(() => {
    const panel = trigger.current?.closest('[data-slot="sidebar"], aside, [role="dialog"]')
    const scope = panel?.matches('[data-slot="sidebar"]')
      ? panel.closest('[data-forge-sidebar-provider]') ?? panel : panel
    if (!scope || (!config && !onSearchClick)) return
    function keydown(event: Event) {
      if (!(event instanceof KeyboardEvent) || event.defaultPrevented || !(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'k') return
      if (!trigger.current?.getClientRects().length) return
      const owner = event.target instanceof Element && event.target.closest('[data-slot="sidebar"], aside, [role="dialog"]')
      if (owner && owner !== panel) return
      event.preventDefault()
      trigger.current.click()
    }
    scope.addEventListener('keydown', keydown)
    return () => scope.removeEventListener('keydown', keydown)
  }, [config, onSearchClick])
  return <>
    <button ref={trigger} type="button" data-slot="sidebar-search" data-compact={compact || undefined}
      aria-label={compact ? placeholder || 'Search' : undefined} title={compact ? placeholder || 'Search' : undefined}
      aria-haspopup={config ? 'dialog' : undefined}
      onClick={() => { if (config) setOpen(true); else onSearchClick?.() }}>
      <Search20Regular aria-hidden="true" />
      {!compact && <><span>{placeholder}</span>{shortcut && <kbd>{shortcut}</kbd>}</>}
    </button>
    {config && <CommandDialog title={title} description="Find a destination." open={open} onOpenChange={setOpen} initialFocusRef={input} showCloseButton>
      <Command label={config.inputLabel ?? 'Find a page'}>
        <CommandInput ref={input} placeholder={placeholder} />
        <CommandList>
          <CommandEmpty>No matching pages.</CommandEmpty>
          {config.items.map(item => <CommandItem key={item.id} value={item.id} keywords={[item.label]} onSelect={() => {setOpen(false); config.onSelect(item.id)}}>
            {item.icon}{item.label}
          </CommandItem>)}
        </CommandList>
      </Command>
    </CommandDialog>}
  </>
}

export function SidebarHeaderContent({ compact = false, compactChildren, gapAfter, children }: {
  compact?: boolean; compactChildren?: ReactNode; gapAfter?: string; children?: ReactNode
}) {
  const content = compact ? compactChildren : children
  if (content == null) return null
  return <div data-slot="sidebar-header-content" data-compact={compact || undefined}
    style={{ alignSelf: compact ? 'center' : undefined, marginBlockEnd: gapAfter }}>{content}</div>
}

export function SidebarChromeFooter({ account, compact, children }: {
  account?: SidebarAccountMenuProps
  compact: boolean
  children?: ReactNode
}) {
  return <>
    {children != null && !compact && <SidebarFooter data-sidebar-custom-footer="">{children}</SidebarFooter>}
    {account && <SidebarAccountMenu {...account} compact={compact} />}
  </>
}
