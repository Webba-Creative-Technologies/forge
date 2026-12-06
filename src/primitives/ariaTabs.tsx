import { forwardRef, type ForwardedRef, type ReactElement, type RefAttributes } from 'react'
import { Tabs as Root, TabList, Tab, TabPanel, type TabListProps } from 'react-aria-components'
import { styledPart } from './styledPart'
import type { TabsListAppearance } from '../components/tabsListAppearance'
import '../styles/tabs-parts.css'

export { tabsListVariants } from '../components/tabsListAppearance'
export const Tabs: typeof Root = styledPart(Root, 'tabs', {}, { 'data-slot': 'tabs' })
export interface TabsListProps<T> extends TabListProps<T>, TabsListAppearance {}
function List<T>({ variant = 'default', stretchLine = true, ...props }: TabsListProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  return <TabList {...props} ref={ref} data-slot="tabs-list" data-variant={variant} data-line-fit={!stretchLine || undefined} />
}
export const TabsList = forwardRef(List) as <T>(props: TabsListProps<T> & RefAttributes<HTMLDivElement>) => ReactElement
export const TabsTrigger: typeof Tab = styledPart(Tab, 'tabs-trigger', {}, { 'data-slot': 'tabs-trigger' })
export const TabsContent: typeof TabPanel = styledPart(TabPanel, 'tabs-content', {}, { 'data-slot': 'tabs-content' })
