import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react'
import { Autocomplete, Collection, Header, Input, Menu, MenuItem, MenuSection, SearchField, Separator, useFilter,
  type AutocompleteProps, type InputProps, type MenuSectionProps } from 'react-aria-components'
import { Search16Regular } from '@fluentui/react-icons'
import { CommandCredit, commandWidth, type CommandAppearanceProps } from '../components/commandAppearance'
export { CommandShortcut } from '../components/Command'

export interface CommandProps extends Omit<AutocompleteProps, 'className' | 'style'>, CommandAppearanceProps {
  className?: string
  dir?: string
  style?: CSSProperties
}
export const Command = forwardRef<HTMLDivElement, CommandProps>(function Command({ className, dir, style, filter, size = 'md', width, attribution, ...props }, ref) {
  const { contains } = useFilter({ sensitivity: 'base' })
  return <div data-forge-part="command" data-size={size} {...{ className, dir, ref }} style={{ width: commandWidth(width), ...style }}>
    <Autocomplete {...props} filter={filter ?? contains} />
    {attribution && <CommandCredit text={attribution} />}
  </div>
})
export const CommandInput = forwardRef<HTMLInputElement, InputProps>(function CommandInput(props, ref) {
  return <SearchField aria-label={props['aria-label'] ?? props.placeholder ?? 'Search commands'} data-forge-part="command-input">
    <Search16Regular aria-hidden="true" /><Input {...props} ref={ref} />
  </SearchField>
})
export const CommandList = Menu
export const CommandItem = MenuItem
export const CommandSeparator = Separator
export function CommandGroup<T extends object>({ heading, children, items, ...props }: MenuSectionProps<T> & { heading?: string }) {
  return <MenuSection {...props}>{heading && <Header data-forge-part="command-heading">{heading}</Header>}
    <Collection items={items}>{children}</Collection></MenuSection>
}
export const CommandEmpty = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CommandEmpty(props, ref) {
  return <div {...props} ref={ref} data-forge-part="command-empty" />
})
