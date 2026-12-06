import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import * as P from '@radix-ui/react-tabs'
import { styledPart } from '../primitives/styledPart'
import type { TabsListAppearance } from './tabsListAppearance'
import '../styles/tabs-parts.css'

export { tabsListVariants } from './tabsListAppearance'
export type ComposableTabsProps = ComponentPropsWithoutRef<typeof P.Root>
export const ComposableTabs: typeof P.Root = styledPart(P.Root, 'tabs', {}, { 'data-slot': 'tabs' })
export type TabsListProps = ComponentPropsWithoutRef<typeof P.List> & TabsListAppearance
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList({ variant = 'default', stretchLine = true, ...props }, ref) {
  return <P.List {...props} ref={ref} data-slot="tabs-list" data-variant={variant} data-line-fit={!stretchLine || undefined} />
})
export const TabsTrigger: typeof P.Trigger = styledPart(P.Trigger, 'tabs-trigger', {}, { 'data-slot': 'tabs-trigger' })
export const TabsContent: typeof P.Content = styledPart(P.Content, 'tabs-content', {}, { 'data-slot': 'tabs-content' })
