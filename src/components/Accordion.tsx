import React, { createContext, forwardRef, useContext, useId, useState, type ReactNode } from 'react'
import { ChevronDown20Regular } from '@fluentui/react-icons'
import { useAccordionSlide } from './useAccordionSlide'
import { accordionContentStyle, accordionHeadingStyle, accordionItemStyle, accordionRootStyle, accordionTriggerStyle, getAccordionPresentation, type AccordionPresentationProps } from './accordionStyles'

interface AccordionSharedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'dir'>, AccordionPresentationProps {
  children: ReactNode
  /** Whether the last open item can close in single mode. */
  collapsible?: boolean
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  /** Wrap arrow-key focus at either end. @default true */
  loopFocus?: boolean
  variant?: 'default' | 'bordered'
}

export type AccordionProps = AccordionSharedProps & (
  | { type?: 'single'; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
)

const AccordionContext = createContext<{
  values: string[]
  toggle: (value: string) => void
  disabled: boolean
  lockOpen: boolean
  orientation: 'horizontal' | 'vertical'
} | null>(null)

function itemValues(value: string | string[] | undefined) {
  return Array.isArray(value) ? value : value ? [value] : []
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  const {
    type, value, defaultValue, onValueChange,
    disabled = false, collapsible = false, orientation = 'vertical', loopFocus = true,
    variant = 'default', animated = true, hoverEffect = 'solid', onKeyDown, children, style, ...dom
  } = props
  const attach = useAccordionSlide(ref, animated)
  const allowsMultiple = type === 'multiple'
  const [local, setLocal] = useState(() => itemValues(defaultValue))
  const values = value === undefined ? local : itemValues(value)
  const lockOpen = !allowsMultiple && !collapsible

  function toggle(id: string) {
    if (disabled || (lockOpen && values.includes(id))) return
    const next = values.includes(id) ? values.filter(current => current !== id) : allowsMultiple ? [...values, id] : [id]
    if (value === undefined) setLocal(next)
    if (props.type === 'multiple') props.onValueChange?.(next)
    else props.onValueChange?.(next[0] ?? '')
  }

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const root = event.currentTarget
    const target = event.target
    if (!(target instanceof HTMLButtonElement) || !target.hasAttribute('data-accordion-trigger') || target.closest('[data-accordion-root]') !== root) return
    const horizontal = orientation === 'horizontal'
    const rtl = horizontal && getComputedStyle(root).direction === 'rtl'
    const nextKey = horizontal ? rtl ? 'ArrowLeft' : 'ArrowRight' : 'ArrowDown'
    const previousKey = horizontal ? rtl ? 'ArrowRight' : 'ArrowLeft' : 'ArrowUp'
    if (!['Home', 'End', nextKey, previousKey].includes(event.key)) return
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-accordion-trigger]:enabled'))
      .filter(button => button.closest('[data-accordion-root]') === root)
    const index = buttons.indexOf(target)
    if (index === -1) return
    let next = index + (event.key === nextKey ? 1 : -1)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = buttons.length - 1
    if (loopFocus) next = (next + buttons.length) % buttons.length
    event.preventDefault()
    buttons[next]?.focus()
  }

  return (
    <AccordionContext.Provider value={{ values, toggle, disabled, lockOpen, orientation }}>
      <div {...dom} ref={attach} data-accordion-root="" data-orientation={orientation} data-disabled={disabled || undefined}
        onKeyDown={navigate} style={{
          ...accordionRootStyle, ...getAccordionPresentation(hoverEffect), flexDirection: orientation === 'horizontal' ? 'row' : 'column',
          ...(variant === 'bordered' && { border: '1px solid var(--border-color)' }), ...style,
        }}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
})

const ItemContext = createContext<{
  open: boolean
  disabled: boolean
  locked: boolean
  toggle: () => void
  triggerId: string
  panelId: string
  orientation: 'horizontal' | 'vertical'
} | null>(null)
const HeaderContext = createContext(false)

function useItem() {
  const item = useContext(ItemContext)
  if (!item) throw new Error('Accordion parts must be rendered inside AccordionItem.')
  return item
}

export interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Stable selection key. */
  value: string
  /** Generates the trigger and content for a compact Forge item. */
  title?: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
  children: ReactNode
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem({
  value, id, title, subtitle, icon, badge, disabled = false, children, style, ...dom
}, ref) {
  const root = useContext(AccordionContext)
  const uid = useId()
  if (!root) throw new Error('AccordionItem must be rendered inside Accordion.')
  const itemKey = value
  const open = root.values.includes(itemKey)
  const inactive = root.disabled || disabled
  return (
    <ItemContext.Provider value={{
      open, disabled: inactive, locked: open && root.lockOpen, toggle: () => root.toggle(itemKey),
      triggerId: uid + '-trigger', panelId: uid + '-panel', orientation: root.orientation,
    }}>
      <HeaderContext.Provider value={false}>
        <div {...dom} ref={ref} data-state={open ? 'open' : 'closed'}
          data-disabled={inactive || undefined} data-orientation={root.orientation}
          style={{ ...accordionItemStyle, ...(inactive && { opacity: 0.5 }), ...style }}>
          {title === undefined ? children : (
            <>
              <AccordionTrigger>
                {icon && <span aria-hidden="true" style={{ display: 'inline-flex', flexShrink: 0 }}>{icon}</span>}
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span data-accordion-label="">{title}</span>
                  {subtitle && <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: 2 }}>{subtitle}</span>}
                </span>
                {badge}
              </AccordionTrigger>
              <AccordionContent keepMounted style={icon ? { paddingInlineStart: '3rem' } : undefined}>{children}</AccordionContent>
            </>
          )}
        </div>
      </HeaderContext.Provider>
    </ItemContext.Provider>
  )
})

export interface AccordionHeaderProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6
}
export const AccordionHeader = forwardRef<HTMLHeadingElement, AccordionHeaderProps>(function AccordionHeader({
  level = 3, children, style, ...dom
}, ref) {
  const item = useItem()
  const Heading = ('h' + level) as 'h3'
  return (
    <HeaderContext.Provider value>
      <Heading {...dom} ref={ref} data-state={item.open ? 'open' : 'closed'} data-disabled={item.disabled || undefined}
        data-orientation={item.orientation} style={{ ...accordionHeadingStyle, ...style }}>{children}</Heading>
    </HeaderContext.Provider>
  )
})

export interface AccordionTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'id'> {
  /** Replaces the trailing chevron. Pass null to hide it. */
  indicator?: ReactNode
}

export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(function AccordionTrigger({
  children, indicator, onClick, disabled, style, ...dom
}, ref) {
  const item = useItem()
  const hasHeading = useContext(HeaderContext)
  const inactive = item.disabled || disabled
  const button = (
    <button {...dom} ref={ref} type="button" data-forge-part="accordion-trigger"
      id={item.triggerId} data-accordion-trigger="" data-state={item.open ? 'open' : 'closed'}
      data-disabled={inactive || undefined} data-orientation={item.orientation} disabled={inactive}
      aria-expanded={item.open} aria-controls={item.panelId} aria-disabled={item.locked || undefined}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented && !inactive && !item.locked) item.toggle() }}
      style={{ ...accordionTriggerStyle,
        ...(inactive && { cursor: 'not-allowed' }), ...style }}>
      <span style={{ display: 'flex', flex: 1, minWidth: 0, alignItems: 'center', gap: '0.75rem' }}>{children}</span>
      {indicator === undefined ? (
        <ChevronDown20Regular aria-hidden="true" style={{
          flexShrink: 0, color: 'var(--text-muted)', transform: item.open ? 'rotate(180deg)' : undefined,
        }} />
      ) : indicator}
    </button>
  )
  return hasHeading ? button : <AccordionHeader>{button}</AccordionHeader>
})

export interface AccordionContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'id'> {
  /** Preserve child state while the panel is closed. */
  keepMounted?: boolean
}

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(function AccordionContent({
  keepMounted = false, children, style, ...dom
}, ref) {
  const item = useItem()
  return (
    <div {...dom} ref={ref} id={item.panelId} role="region" aria-labelledby={item.triggerId}
      data-state={item.open ? 'open' : 'closed'} data-orientation={item.orientation} data-disabled={item.disabled || undefined}
      hidden={!item.open} style={{ ...accordionContentStyle, ...style }}>
      {(item.open || keepMounted) && children}
    </div>
  )
})

// COLLAPSIBLE (standalone, simpler version)
export { Collapsible, CollapsibleTrigger, CollapsibleContent } from './Collapsible'

// FAQ ACCORDION (pre-styled for FAQ use case)
interface FAQItem {
  question: string
  answer: ReactNode
}

interface FAQAccordionProps {
  items: FAQItem[]
  multiple?: boolean
}

export function FAQAccordion({ items, multiple = false }: FAQAccordionProps) {
  return (
    <Accordion type={multiple ? 'multiple' : 'single'} collapsible>
      {items.map((item, index) => (
        <AccordionItem
          key={index}
          value={`faq-${index}`}
          title={item.question}
        >
          <div style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6
          }}>
            {item.answer}
          </div>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
