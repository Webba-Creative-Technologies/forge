'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Search16Regular } from '@fluentui/react-icons'
import { Button, Command, CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList, HStack, Text, VStack } from 'wss3-forge'

export interface GlobalSearchResult {
  id: string
  type: string
  title: string
  subtitle?: string
  icon?: ReactNode
  route?: string
  keywords?: string[]
  aliases?: string[]
}

export interface GlobalSearchProps {
  onSearch: (query: string) => GlobalSearchResult[]
  onSelect: (result: GlobalSearchResult) => void
  shortcut?: boolean
  placeholder?: string
}

export function GlobalSearch({ onSearch, onSelect, shortcut = true, placeholder = 'Search workspace' }: GlobalSearchProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!shortcut) return
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey ||
        (!event.ctrlKey && !event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      event.stopPropagation()
      if (open || event.repeat) return
      const active = document.activeElement
      returnFocus.current = active instanceof HTMLElement && active !== document.body ? active : trigger.current
      setOpen(true)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [shortcut, open])

  function close() {
    setOpen(false)
    setQuery('')
    returnFocus.current?.focus({ preventScroll: true })
  }

  return <>
    <Button ref={trigger} type="button" variant="secondary" icon={<Search16Regular aria-hidden="true" />}
      aria-keyshortcuts={shortcut ? 'Control+K Meta+K' : undefined} aria-haspopup="dialog" aria-expanded={open}
      onClick={() => { returnFocus.current = trigger.current; setOpen(true) }}>Search</Button>
    <CommandDialog open={open} onOpenChange={next => { if (!next) close() }} title="Workspace search" description="Find a page or document in your workspace." showCloseButton>
      <Command label={placeholder} shouldFilter={false} loop>
        <CommandInput aria-label={placeholder} placeholder={placeholder} value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>{query.trim() ? 'No results found.' : 'Type to search.'}</CommandEmpty>
          {(open && query.trim() ? onSearch(query) : []).map(result =>
            <CommandItem key={result.type + ':' + result.id} value={result.type + ':' + result.id}
              onSelect={() => { close(); onSelect(result) }}>
              <HStack align="center" gap="sm">{result.icon}
                <VStack align="start" gap="xs">
                  <Text size="sm">{result.title}</Text>
                  {result.subtitle && <Text size="xs" color="muted">{result.subtitle}</Text>}
                </VStack>
              </HStack>
            </CommandItem>)}
        </CommandList>
      </Command>
    </CommandDialog>
  </>
}
