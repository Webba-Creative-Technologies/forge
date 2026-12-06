import type { CSSProperties } from 'react'
import {
  accordionContentStyle, accordionHeadingStyle, accordionItemStyle, accordionRootStyle, accordionTriggerStyle,
  getAccordionPresentation, type AccordionPresentationProps
} from '../components/accordionStyles'

type AccordionHoverEffect = AccordionPresentationProps['hoverEffect']
type RootStyle<State> = CSSProperties | ((state: State) => CSSProperties | undefined)

// Base UI and React Aria let consumers style the root from its live state.
export function accordionStyle(hoverEffect: AccordionHoverEffect, style?: CSSProperties): CSSProperties
export function accordionStyle<State>(hoverEffect: AccordionHoverEffect, style?: RootStyle<State>): RootStyle<State>
export function accordionStyle<State>(hoverEffect: AccordionHoverEffect, style?: RootStyle<State>) {
  const base = { ...accordionRootStyle, ...getAccordionPresentation(hoverEffect) }
  return typeof style === 'function' ? (state: State) => ({ ...base, ...style(state) }) : { ...base, ...style }
}

export const accordionParts = {
  item: ['accordion-item', accordionItemStyle],
  header: ['accordion-header', accordionHeadingStyle],
  trigger: ['accordion-trigger', { ...accordionTriggerStyle, backgroundColor: 'var(--forge-accordion-trigger-fill, transparent)' }],
  content: ['accordion-content', {
    ...accordionContentStyle,
    padding: `var(--forge-accordion-panel-padding, ${accordionContentStyle.padding})`
  }]
} as const
