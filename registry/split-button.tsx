'use client'

import { ArrowDownload16Regular, ChevronDown16Regular } from '@fluentui/react-icons'
import { Button, ButtonGroup, DropdownMenu, type DropdownItem } from 'wss3-forge'

export interface SplitButtonProps {
  label: string
  onAction: () => void
  alternatives: readonly DropdownItem[]
  loading?: boolean
  disabled?: boolean
}

export function SplitButton({ label, onAction, alternatives, loading, disabled }: SplitButtonProps) {
  return <ButtonGroup aria-label={label + ' actions'}>
      <Button type="button" variant="secondary" size="sm" disabled={disabled} loading={loading} icon={<ArrowDownload16Regular />}
        onClick={onAction}>{label}</Button>
      <DropdownMenu align="right" items={[...alternatives]}
        trigger={<Button type="button" variant="secondary" size="icon-sm"
          aria-label={'More options for ' + label} disabled={disabled || loading || !alternatives.length}
          icon={<ChevronDown16Regular aria-hidden="true" />} />} />
  </ButtonGroup>
}
