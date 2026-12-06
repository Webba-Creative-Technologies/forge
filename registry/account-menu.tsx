'use client'

import { ArrowExit16Regular, ChevronDown16Regular } from '@fluentui/react-icons'
import { Avatar, Button, DropdownMenu, type DropdownCategory, type DropdownItem } from 'wss3-forge'

export interface AccountMenuProps {
  name: string
  email?: string
  avatar?: string
  items: readonly DropdownItem[]
  onSignOut?: () => void
}

export function AccountMenu({ name, email, avatar, items, onSignOut }: AccountMenuProps) {
  const categories: DropdownCategory[] = items.length ? [{ label: email ?? name, items: [...items] }] : []
  if (onSignOut) categories.push({ label: 'Session', items: [
    { id: 'sign-out', label: 'Sign out', icon: <ArrowExit16Regular aria-hidden="true" />, onClick: onSignOut },
  ] })
  return <DropdownMenu align="right" categories={categories} trigger={
    <Button type="button" variant="secondary" size="sm" disabled={!categories.length}
      icon={<Avatar name={name} src={avatar} size="xs" />} rightIcon={<ChevronDown16Regular aria-hidden="true" />}
      aria-label={'Account menu for ' + name}>{name}</Button>
  } />
}
