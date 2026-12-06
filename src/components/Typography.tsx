import '../styles/label.css'
import '../styles/kbd.css'
import { createElement, ReactNode, forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributes, type LabelHTMLAttributes } from 'react'
import { ArrowUpRight12Regular } from '@fluentui/react-icons'
import { composeInteractionBindings, useInteractionState } from '../hooks/useInteractionState'
import { resolveResponsiveValue, useLayoutBreakpoint, type ResponsiveValue } from '../hooks/useResponsive'

// HEADING
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export interface HeadingProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  level?: HeadingLevel
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span'
  size?: ResponsiveValue<'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'>
  weight?: ResponsiveValue<'normal' | 'medium' | 'semibold' | 'bold'>
  color?: 'primary' | 'secondary' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | string
  align?: ResponsiveValue<'left' | 'center' | 'right' | 'start' | 'end'>
  wrap?: ResponsiveValue<'wrap' | 'nowrap' | 'pretty' | 'balance'>
  /** Use true for one line, or a positive integer to clamp multiple lines. */
  truncate?: boolean | number
  className?: string
  style?: React.CSSProperties
}

const HEADING_SIZES = {
  xs: { fontSize: '0.75rem' },
  sm: { fontSize: '0.875rem' },
  md: { fontSize: '1rem' },
  lg: { fontSize: '1.125rem' },
  xl: { fontSize: '1.25rem' },
  '2xl': { fontSize: '1.5rem' },
  '3xl': { fontSize: '1.875rem' },
  '4xl': { fontSize: '2.25rem' }
}

const LEVEL_DEFAULTS: Record<HeadingLevel, keyof typeof HEADING_SIZES> = {
  1: '3xl',
  2: '2xl',
  3: 'xl',
  4: 'lg',
  5: 'md',
  6: 'sm'
}

const WEIGHT_MAP = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700
}

const COLOR_MAP: Record<string, string> = {
  primary: 'var(--text-primary)',
  secondary: 'var(--text-secondary)',
  muted: 'var(--text-muted)',
  brand: 'var(--brand-text, var(--brand-primary))',
  success: 'var(--success-text, var(--success))',
  warning: 'var(--warning-text, var(--warning))',
  error: 'var(--error-text, var(--error))',
}

export const Heading = forwardRef<HTMLElement, HeadingProps>(function Heading({
  children,
  level = 2,
  as,
  size,
  weight = 'semibold',
  color = 'primary',
  align,
  wrap,
  truncate,
  className,
  style,
  ...nativeProps
}, ref) {
  const Component = as ?? (`h${level}` as const)
  const responsive = typeof size === 'object' || typeof weight === 'object' || typeof align === 'object' || typeof wrap === 'object'
  const breakpoint = useLayoutBreakpoint(responsive)
  const defaultSize = LEVEL_DEFAULTS[level]
  const resolvedSize = resolveResponsiveValue(size ?? defaultSize, defaultSize, breakpoint)
  const lines = truncate === true ? 1 : typeof truncate === 'number' && Number.isFinite(truncate) ? Math.floor(truncate) : 0
  return createElement(Component, {
      ...nativeProps, ref, className,
      style: {
        margin: 0,
        ...HEADING_SIZES[resolvedSize],
        fontWeight: WEIGHT_MAP[resolveResponsiveValue(weight, 'semibold', breakpoint)],
        color: COLOR_MAP[color] || color,
        textAlign: resolveResponsiveValue(align, undefined, breakpoint),
        textWrap: lines === 1 ? 'nowrap' : lines > 1 ? 'wrap' : resolveResponsiveValue(wrap, undefined, breakpoint),
        ...(lines === 1 ? {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0, maxWidth: '100%',
          ...(Component === 'span' && { display: 'inline-block' }),
        } : lines > 1 ? {
          overflow: 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines,
          minWidth: 0, maxWidth: '100%',
        } : {}),
        ...style
      },
    }, children)
})

// TEXT
interface TextProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  as?: 'p' | 'span' | 'div' | 'label'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  color?: 'primary' | 'secondary' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | string
  align?: 'left' | 'center' | 'right' | 'justify'
  truncate?: boolean | number // true for single line, number for multi-line
  italic?: boolean
  underline?: boolean
  strikethrough?: boolean
  uppercase?: boolean
  className?: string
  style?: React.CSSProperties
}

const TEXT_SIZES = {
  xs: { fontSize: '0.75rem', lineHeight: '1rem' },      // 12px
  sm: { fontSize: '0.8125rem', lineHeight: '1.25rem' }, // 13px
  md: { fontSize: '0.875rem', lineHeight: '1.5rem' },   // 14px
  lg: { fontSize: '1rem', lineHeight: '1.75rem' }       // 16px
}

export function Text({
  children,
  as: Component = 'p',
  size = 'md',
  weight = 'normal',
  color = 'primary',
  align,
  truncate,
  italic,
  underline,
  strikethrough,
  uppercase,
  className,
  style,
  ...nativeProps
}: TextProps) {
  const lines = truncate === true ? 1 : typeof truncate === 'number' && Number.isFinite(truncate) ? Math.floor(truncate) : 0
  const truncateStyles: React.CSSProperties = lines === 1
    ? {
        ...(Component === 'span' || Component === 'label' ? { display: 'inline-block' } : {}),
        minWidth: 0,
        maxWidth: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }
    : lines > 1
      ? {
          minWidth: 0,
          maxWidth: '100%',
          whiteSpace: 'normal',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: lines,
          WebkitBoxOrient: 'vertical'
        }
      : {}

  return (
    <Component
      {...nativeProps}
      className={className}
      style={{
        margin: 0,
        ...TEXT_SIZES[size],
        fontWeight: WEIGHT_MAP[weight],
        color: COLOR_MAP[color] || color,
        textAlign: align,
        fontStyle: italic ? 'italic' : undefined,
        textDecoration: [underline && 'underline', strikethrough && 'line-through'].filter(Boolean).join(' ') || undefined,
        textTransform: uppercase ? 'uppercase' : undefined,
        letterSpacing: uppercase ? '0.05em' : undefined,
        ...truncateStyles,
        ...style
      }}
    >
      {children}
    </Component>
  )
}

// LABEL
export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Show the required marker next to the visible label. Set required on the associated control too. */
  required?: boolean
  size?: 'sm' | 'md'
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label({ children, required, size = 'md', ...props }, ref) {
  return <label {...props} ref={ref} data-slot="label" data-size={size}>
    {children}{required && <span data-forge-required-marker="" aria-hidden="true">*</span>}
  </label>
})

// LINK
type LinkElement = HTMLAnchorElement | HTMLButtonElement

export interface LinkProps extends Omit<AnchorHTMLAttributes<LinkElement>, 'type'> {
  children: ReactNode
  variant?: 'default' | 'muted' | 'brand' | 'underline'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  external?: boolean
  disabled?: boolean
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
  name?: string
  value?: string | number | readonly string[]
  form?: string
}

export const Link = forwardRef<LinkElement, LinkProps>(function Link({
  children,
  href,
  onClick,
  variant = 'default',
  size = 'md',
  external,
  disabled,
  className,
  style,
  type,
  name,
  value,
  form,
  target,
  rel,
  download,
  hrefLang,
  media,
  ping,
  referrerPolicy,
  ...props
}, ref) {
  const { hovered, bind } = useInteractionState({ enabled: !disabled })

  const getVariantColors = (variant: string, isHovered: boolean) => {
    switch (variant) {
      case 'default':
        return {
          color: isHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
          textDecoration: 'underline',
          textUnderlineOffset: '2px'
        }
      case 'muted':
        return {
          color: isHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
          textDecoration: isHovered ? 'underline' : 'none'
        }
      case 'brand':
        return {
          color: 'var(--brand-text)',
          textDecoration: isHovered ? 'underline' : 'none',
          fontWeight: 500
        }
      case 'underline':
        return {
          color: 'var(--text-primary)',
          textDecoration: 'underline',
          textUnderlineOffset: '2px'
        }
      default:
        return {}
    }
  }

  const commonProps = {
    ...props,
    ...composeInteractionBindings(bind, props),
    onClick: disabled ? undefined : onClick,
    className,
    style: {
      ...TEXT_SIZES[size],
      ...getVariantColors(variant, hovered && !disabled),
      display: 'inline',
      background: 'none',
      border: 'none',
      padding: 0,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      transition: 'color 0.15s ease, text-decoration 0.15s ease',
      ...style
    } as React.CSSProperties
  }
  const content = (
    <>
      {children}
      {external && <ArrowUpRight12Regular aria-hidden="true" style={{ marginInlineStart: '0.25em', verticalAlign: 'baseline' }} />}
    </>
  )

  if (href) {
    const opensNewTab = external || target === '_blank'
    const safeRel = opensNewTab ? [...new Set([...(rel?.split(/\s+/).filter(Boolean) ?? []), 'noopener', 'noreferrer'])].join(' ') : rel
    return <a {...commonProps} ref={ref as React.Ref<HTMLAnchorElement>} href={disabled ? undefined : href}
      onClick={disabled ? event => { event.preventDefault(); event.stopPropagation() } : onClick}
      role={commonProps.role ?? (disabled ? 'link' : undefined)}
      aria-disabled={disabled || commonProps['aria-disabled']}
      tabIndex={disabled ? -1 : commonProps.tabIndex}
      target={external ? '_blank' : target} rel={safeRel}
      download={download} hrefLang={hrefLang} media={media} ping={ping} referrerPolicy={referrerPolicy}
    >{content}</a>
  }
  return <button {...commonProps} ref={ref as React.Ref<HTMLButtonElement>} type={type} name={name}
    value={value} form={form} disabled={disabled}
  >{content}</button>
})

// KBD (Keyboard shortcut)
export interface KbdProps extends HTMLAttributes<HTMLElement> {
  size?: 'sm' | 'md'
  variant?: 'default' | 'outline'
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ size = 'md', variant = 'default', ...props }, ref) {
  const named = props['aria-label'] || props['aria-labelledby']
  return <kbd role={named ? 'img' : undefined} data-forge-part="kbd" data-size={size} data-variant={variant} ref={ref} {...props} />
})

export const KbdGroup = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function KbdGroup(props, ref) {
  const named = props['aria-label'] || props['aria-labelledby']
  return <kbd role={named ? 'group' : undefined} ref={ref} data-forge-part="kbd-group" {...props} />
})

// SHORTCUT (Multiple keys)
interface ShortcutProps {
  keys: string[]
  size?: 'sm' | 'md'
  className?: string
  style?: React.CSSProperties
}

export function Shortcut({ keys, size = 'md', className, style }: ShortcutProps) {
  return (
    <KbdGroup className={className} style={style}>
      {keys.map((key, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <Kbd size={size}>{key}</Kbd>
          {i < keys.length - 1 && (
            <span style={{ color: 'var(--text-muted)', fontSize: size === 'sm' ? '0.625rem' : '0.75rem' }}>+</span>
          )}
        </span>
      ))}
    </KbdGroup>
  )
}
