'use client'

import { Add16Regular, Checkmark16Regular, ChevronDown16Regular } from '@fluentui/react-icons'
import { Avatar, Button, DropdownMenu } from 'wss3-forge'

export interface TeamSwitcherProps {
  teams: readonly { id: string; name: string; avatar?: string; disabled?: boolean }[]
  value: string
  onChange: (teamId: string) => void
  onCreate?: () => void
}

export function TeamSwitcher({ teams, value, onChange, onCreate }: TeamSwitcherProps) {
  const current = teams.find(team => team.id === value)
  const items = teams.map(team => ({
    id: team.id, label: team.name, disabled: team.disabled,
    icon: <span aria-hidden="true">{team.id === value
      ? <Checkmark16Regular />
      : <Avatar name={team.name} src={team.avatar} size="xs" />}</span>,
    onClick: () => onChange(team.id),
  }))
  return <DropdownMenu
    categories={[
      { label: 'Teams', items },
      ...(onCreate ? [{ label: 'Manage teams', items: [{ id: 'create-team', label: 'Create team', icon: <Add16Regular aria-hidden="true" />, onClick: onCreate }] }] : []),
    ]}
    trigger={<Button type="button" variant="secondary" size="sm" rightIcon={<ChevronDown16Regular aria-hidden="true" />}
      icon={current && <Avatar name={current.name} src={current.avatar} size="xs" />}
      disabled={!teams.length && !onCreate}
      aria-label={current ? 'Switch team, current team ' + current.name : 'Switch team'}>
      {current?.name ?? 'Choose team'}
    </Button>}
  />
}
