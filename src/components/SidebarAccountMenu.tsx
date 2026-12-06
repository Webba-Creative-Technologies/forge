import { ChevronUpDown16Regular } from '@fluentui/react-icons'
import { Avatar } from './Avatar'
import { DropdownMenu, type DropdownItem } from './Dropdown'
import { SidebarFooter, SidebarMenuButton, useSidebarRail } from './Sidebar'
import { Text } from './Typography'

export interface SidebarAccountMenuProps {
  name: string
  email?: string
  avatarSrc?: string
  items: DropdownItem[]
  /** Accessible name of the account button. */
  label?: string
  /** Overrides the enclosing sidebar's icon-rail presentation. */
  compact?: boolean
}

export function SidebarAccountMenu({ name, email, avatarSrc, items, label = 'Account menu', compact }: SidebarAccountMenuProps) {
  const inRail = useSidebarRail()
  const iconOnly = compact ?? inRail
  return (
    <SidebarFooter data-sidebar-account="" data-compact={iconOnly || undefined}>
      <DropdownMenu side="top" items={items} trigger={
        <SidebarMenuButton size="lg" aria-label={label}>
          <Avatar name={name} src={avatarSrc} size={iconOnly ? 'xs' : 'sm'} showTooltip={false} style={{ cursor: 'inherit' }} />
          {!iconOnly && <>
            <span className="forge-sidebar-account-details">
              <Text size="sm" weight="semibold" truncate>{name}</Text>
              {email && <Text size="xs" truncate>{email}</Text>}
            </span>
            <ChevronUpDown16Regular aria-hidden="true" />
          </>}
        </SidebarMenuButton>
      } />
    </SidebarFooter>
  )
}
