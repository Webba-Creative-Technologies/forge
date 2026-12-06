import { forwardRef, useContext, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { ArrowRight16Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import { Text } from './Typography'
import { useForge } from './ForgeProvider'
import { composeInteractionBindings, useInteractionState } from '../hooks/useInteractionState'
import '../styles/card.css'
import { CardSurfaceContext } from './cardSurface'

// CARD (Base container)
type CardPadding = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
  children?: ReactNode
  title?: string
  subtitle?: string
  action?: { label: string; onClick: () => void }
  padding?: CardPadding
  size?: 'default' | 'sm'
  variant?: 'default' | 'raised' | 'subtle' | 'outlined'
  onClick?: () => void
  hoverable?: boolean
  className?: string
  style?: CSSProperties & { '--card-spacing'?: string }
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({
  children,
  title,
  subtitle,
  action,
  size = 'default',
  padding,
  variant = 'default',
  onClick,
  hoverable,
  className,
  style, ...dom
}, ref) {
  const { shadows, theme } = useForge()
  const spacePressed = useRef(false)
  const disabled = dom['aria-disabled'] === true || dom['aria-disabled'] === 'true'
  const parentSurface = useContext(CardSurfaceContext)
  const isInteractive = !disabled && !!(onClick || hoverable)
  const { hovered: isHovered, pressed: isPressed, bind } = useInteractionState({ enabled: isInteractive })

  // Padding resolves to the unified spacing scale (--spacing-*).
  // Small and medium cards keep their default extra inset as the theme spacing changes.
  const paddingStyles: Record<CardPadding, string | number> = {
    none: '0px',
    xs: 'var(--spacing-xs)',  // 4px
    sm: 'calc(var(--spacing-sm, 0.5rem) + 0.375rem)',
    md: 'calc(var(--spacing-md, 1rem) + 0.25rem)',
    lg: 'var(--spacing-lg)',   // 24px
    xl: 'var(--spacing-xl)',   // 32px
    '2xl': 'var(--spacing-2xl)', // 48px
    '3xl': 'var(--spacing-3xl)', // 64px
    '4xl': 'var(--spacing-4xl)'  // 96px
  }
  // Dense presets can shrink spacing tokens. Keep a readable default inset while
  // allowing an explicit padding token (including zero) to follow the preset.
  const inset = padding !== undefined ? paddingStyles[padding] : size === 'sm'
    ? 'max(1rem, var(--spacing-md, 1rem))'
    : 'max(1.5rem, var(--spacing-lg, 1.5rem))'

  const preferredSurface = variant === 'raised' ? 'tertiary' : 'secondary'
  const surface = parentSurface === preferredSurface
    ? preferredSurface === 'secondary' ? 'tertiary' : 'secondary'
    : preferredSurface
  const surfaceToken = `var(--bg-${surface})`
  const surroundingToken = `var(--bg-${parentSurface ?? 'primary'})`
  const paints = { primary: theme.bgPrimary, secondary: theme.bgSecondary, tertiary: theme.bgTertiary }
  const reusedPaint = paints[surface].trim().toLowerCase() === paints[parentSurface ?? 'primary'].trim().toLowerCase()
  const distinctFill = reusedPaint
    ? `color-mix(in srgb, ${surfaceToken} ${surface === 'secondary' ? 92 : 84}%, var(--text-primary))`
    : surfaceToken
  const fill = variant === 'subtle' ? `color-mix(in srgb, ${distinctFill} 60%, ${surroundingToken})` : distinctFill
  const backgroundColor = isInteractive && isHovered ? `color-mix(in srgb, ${fill} 96%, var(--text-primary))` : fill

  const override = style?.background ?? style?.backgroundColor
  let childSurface = surface as typeof parentSurface
  if (override === 'var(--bg-secondary)' || override === 'var(--bg-tertiary)') {
    childSurface = override === 'var(--bg-secondary)' ? 'secondary' : 'tertiary'
  } else if (override === 'var(--bg-primary)') {
    childSurface = null
  } else if (override === 'transparent') {
    childSurface = parentSurface
  }

  return (
    <div
      {...dom}
      ref={ref}
      data-forge-part="card" data-slot="card"
      data-clickable={onClick && !disabled ? '' : undefined}
      data-size={size}
      onClick={onClick && (event => {
        if (disabled || event.defaultPrevented) return
        const control = event.target instanceof Element && event.target.closest('button, a[href], input, select, textarea, label, summary, [contenteditable="true"], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])')
        if (control && control !== event.currentTarget && event.currentTarget.contains(control)) return
        if (event.currentTarget.contains(event.target as Node)) onClick()
      })}
      {...composeInteractionBindings(bind, dom)}
      role={dom.role ?? (onClick && !action ? 'button' : undefined)}
      tabIndex={dom.tabIndex ?? (onClick && !action ? 0 : undefined)}
      onBlur={event => {
        spacePressed.current = false
        bind.onBlur()
        dom.onBlur?.(event)
      }}
      onKeyDown={event => {
        dom.onKeyDown?.(event)
        if (event.defaultPrevented || event.target !== event.currentTarget || !onClick || action || disabled) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (event.key === ' ') spacePressed.current = true
          else if (!event.repeat) event.currentTarget.click()
        }
      }}
      onKeyUp={event => {
        dom.onKeyUp?.(event)
        if (event.key !== ' ' || !spacePressed.current) return
        spacePressed.current = false
        if (!event.defaultPrevented && event.target === event.currentTarget && onClick && !action && !disabled) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      className={className || ''}
      style={{
        backgroundColor,
        ...{ '--field-surface': childSurface === 'tertiary' ? 'var(--bg-elevated)' : 'var(--bg-tertiary)' },
        borderRadius: 'var(--radius-lg)',
        ...{ '--card-spacing': inset },
        padding: 'var(--card-spacing)',
        border: variant === 'outlined' ? '1px solid var(--border-subtle)' : undefined,
        boxShadow: shadows && variant === 'default' ? 'var(--shadow-card)' : undefined,
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: onClick && !disabled && isPressed ? 'scale(0.99)' : undefined,
        ...style
      }}
    >
      {onClick && action && <button className="forge-card-main-action" type="button" disabled={disabled}
        aria-labelledby={dom['aria-labelledby']} aria-label={dom['aria-label'] || title || 'Open card'}
        onClick={onClick} />}
      {(title || subtitle || action) && (
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: children ? 'var(--card-spacing)' : 0,
          gap: '1rem'
        }}>
          <div>
            {title && (
              <Text size="sm" weight="semibold">{title}</Text>
            )}
            {subtitle && (
              <Text size="xs" color="muted" style={{ marginBlockStart: title ? 4 : 0 }}>{subtitle}</Text>
            )}
          </div>
          {action && (
            <Button
              variant="ghost"
              size="xs"
              rightIcon={<ArrowRight16Regular />}
              onClick={(e) => {
                e.stopPropagation()
                action.onClick()
              }}
            >
              {action.label}
            </Button>
          )}
        </div>
      )}
      <CardSurfaceContext.Provider value={childSurface}>{children}</CardSurfaceContext.Provider>
    </div>
  )
})

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardHeader(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-header" data-slot="card-header" />
})
export const CardTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardTitle(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-title" data-slot="card-title" />
})
export const CardDescription = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardDescription(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-description" data-slot="card-description" />
})
export const CardAction = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardAction(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-action" data-slot="card-action" />
})
export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardContent(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-content" data-slot="card-content" />
})
export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardFooter(props, ref) {
  return <div {...props} ref={ref} data-forge-part="card-footer" data-slot="card-footer" />
})
