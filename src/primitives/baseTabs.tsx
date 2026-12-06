import { forwardRef } from 'react'
import { Tabs as P } from '@base-ui/react/tabs'
import { styledPart } from './styledPart'
import type { TabsListAppearance } from '../components/tabsListAppearance'
import '../styles/tabs-parts.css'

export { tabsListVariants } from '../components/tabsListAppearance'
export const Tabs: typeof P.Root = styledPart(P.Root, 'tabs', {}, { 'data-slot': 'tabs' })
export interface TabsListProps extends P.List.Props, TabsListAppearance {}
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList({ variant = 'default', stretchLine = true, ...props }, ref) {
  return <P.List ref={ref} {...props} data-slot="tabs-list" data-variant={variant} data-line-fit={!stretchLine || undefined} />
})
export const TabsTrigger: typeof P.Tab = styledPart(P.Tab, 'tabs-trigger', {}, { 'data-slot': 'tabs-trigger' })
export const TabsContent: typeof P.Panel = styledPart(P.Panel, 'tabs-content', {}, { 'data-slot': 'tabs-content' })
