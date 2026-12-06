import { forwardRef, type HTMLAttributes, useContext, useId, type CSSProperties, type ReactNode } from 'react'
import '../styles/separator.css'
import { StackGapContext } from './_stackContext'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  variant?: 'solid' | 'dashed' | 'dotted'
  color?: string
  /** Uses the Stack gap when present, otherwise md. */
  spacing?: 'none' | 'sm' | 'md' | 'lg'
  /** Optional content in a horizontal rule. */
  label?: ReactNode
  /** Use start and end for reading-direction alignment. */
  labelPosition?: 'start' | 'center' | 'end'
  /** Present the rule visually without announcing a separator. @default false */
  decorative?: boolean
}

const spacingMap = { none: '0px', sm: '0.5rem', md: '1rem', lg: '1.5rem' }

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider({
  orientation = 'horizontal',
  variant = 'solid',
  color = 'var(--border-color)',
  spacing,
  label,
  labelPosition = 'center',
  decorative = false,
  children, style: userStyle, ...props
}, ref) {
  const insideStack = useContext(StackGapContext)
  const labelId = useId()
  const hasLabel = orientation === 'horizontal' && label != null && typeof label !== 'boolean' && label !== ''
  const style = {
    '--forge-divider-rule': '1px ' + variant + ' ' + color,
    '--forge-divider-margin': spacingMap[spacing ?? (insideStack ? 'none' : 'md')],
    ...userStyle
  } as CSSProperties

  return (
    <div role={decorative ? 'none' : 'separator'} aria-orientation={decorative ? undefined : orientation}
      data-slot="separator" data-orientation={orientation} ref={ref} style={style}
      data-forge-divider="" data-label-position={hasLabel ? labelPosition : undefined}
      aria-labelledby={hasLabel && !decorative ? labelId : undefined} {...props}>
      {hasLabel ? <span id={labelId} data-forge-divider-label="">{label}</span> : children}
    </div>
  )
})

export function VerticalDivider(props: Omit<DividerProps, 'orientation' | 'label' | 'labelPosition'>) {
  return <Divider {...props} orientation="vertical" />
}

interface SectionDividerProps {
  label?: string
  icon?: ReactNode
  decorative?: boolean
}

export function SectionDivider({ label, icon, decorative }: SectionDividerProps) {
  const insideStack = useContext(StackGapContext)
  return <Divider spacing={insideStack ? 'none' : 'lg'} decorative={decorative} label={icon || label ? (
    <span data-forge-divider-section="">
      {icon && <span aria-hidden="true">{icon}</span>}
      {label && <span>{label}</span>}
    </span>
  ) : undefined} />
}
