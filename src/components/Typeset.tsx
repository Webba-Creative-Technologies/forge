import { createElement, forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { TableScrollRegion } from './TableScrollRegion'
import '../styles/typeset.css'

type TypesetVariable = '--typeset-size' | '--typeset-leading' | '--typeset-flow' | '--typeset-font-body' | '--typeset-font-heading' | '--typeset-font-mono'
export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'section' | 'div'
  /** A reading rhythm for documentation, long articles or small embedded passages. */
  preset?: 'docs' | 'reading' | 'compact'
  style?: CSSProperties & Partial<Record<TypesetVariable, string | number>>
}

export const Typography = forwardRef<HTMLElement, TypographyProps>(function Typography({
  as: Element = 'article', preset = 'docs', className, ...props
}, ref) {
  return createElement(Element, { ...props, ref, className: ['forge-typeset', className].filter(Boolean).join(' '),
    'data-slot': 'typography', 'data-preset': preset })
})

export interface TypographyScrollProps {
  /** Accessible name for the horizontally scrollable region when its content overflows. */
  label: string
  children: ReactNode
  style?: CSSProperties
}
export function TypographyScroll({ label, children, style }: TypographyScrollProps) {
  return <TableScrollRegion label={label} style={style}>{children}</TableScrollRegion>
}
