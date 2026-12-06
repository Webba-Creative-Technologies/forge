import type { CSSProperties } from 'react'
import '../styles/accordion.css'

export interface AccordionPresentationProps {
  /** Slide panels open unless reduced motion is enabled. @default true */
  animated?: boolean
  /** Visual feedback when pointing at a heading. @default 'solid' */
  hoverEffect?: 'solid' | 'underline' | 'none'
}

export function getAccordionPresentation(hoverEffect: AccordionPresentationProps['hoverEffect'] = 'solid') {
  return {
    '--forge-accordion-hover-fill': hoverEffect === 'solid' ? 'var(--bg-tertiary)' : 'transparent',
    '--forge-accordion-hover-decoration': hoverEffect === 'underline' ? 'underline' : 'none',
  } as CSSProperties
}

export const accordionRootStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  minWidth: 0,
  borderRadius: 'var(--radius-md)',
}

export const accordionItemStyle: CSSProperties = {
  minWidth: 0,
  backgroundColor: 'var(--bg-secondary)',
}

export const accordionHeadingStyle: CSSProperties = { margin: 0, font: 'inherit' }

export const accordionTriggerStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  width: '100%',
  padding: '1rem 1.25rem',
  backgroundColor: 'var(--forge-accordion-trigger-fill, transparent)',
  border: 0,
  color: 'var(--text-primary)',
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: '0.9375rem',
  fontWeight: 500,
  textAlign: 'start',
  overflowWrap: 'anywhere',
}

export const accordionContentStyle: CSSProperties = {
  padding: 'var(--spacing-md, 0.5rem) 1.25rem 1.25rem',
  overflowWrap: 'anywhere',
}
