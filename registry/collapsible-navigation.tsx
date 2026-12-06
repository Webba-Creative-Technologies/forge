'use client'

import { Accordion, AccordionItem, Button, VStack, type ButtonProps } from 'wss3-forge'

export interface CollapsibleNavigationProps {
  groups: readonly { id: string; title: string; links: readonly { id: string; label: string; href?: string }[] }[]
  currentId?: string
  onSelect?: (id: string) => void
  defaultOpen?: string[]
}

export function CollapsibleNavigation({ groups, currentId, onSelect, defaultOpen }: CollapsibleNavigationProps) {
  return <nav aria-label="Sections">
    <Accordion type="multiple" defaultValue={defaultOpen}>
      {groups.map(group => <AccordionItem key={group.id} value={group.id} title={group.title}>
        <VStack gap="xs" style={{ paddingInlineStart: 'var(--spacing-sm)', borderInlineStart: '1px solid var(--border-subtle)' }}>
          {group.links.map(link => {
            const current = link.id === currentId
            const control = {
              variant: current ? 'secondary' : 'ghost', size: 'sm', fullWidth: true,
              style: { justifyContent: 'start' }, 'aria-current': current ? 'page' : undefined,
            } satisfies Pick<ButtonProps, 'variant' | 'size' | 'fullWidth' | 'style' | 'aria-current'>
            const select = onSelect ? () => onSelect(link.id) : undefined
            return link.href
              ? <Button key={link.id} {...control} href={link.href} onClick={select}>{link.label}</Button>
              : <Button key={link.id} {...control} type="button" disabled={!select} onClick={select}>{link.label}</Button>
          })}
        </VStack>
      </AccordionItem>)}
    </Accordion>
  </nav>
}
