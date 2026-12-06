import { CSSProperties, ReactNode, AnchorHTMLAttributes, ButtonHTMLAttributes, type HTMLAttributes, type Ref, forwardRef, isValidElement } from 'react'
import type { ButtonVariant } from '../types'
import { SpinnerIcon } from './SpinnerIcon'
import { composeInteractionBindings, useInteractionState } from '../hooks/useInteractionState'

// SIZE STANDARDS (consistent heights across app)
// Height values reference var(--size-*) tokens (injected by ForgeProvider)
// so a <Button size="md" /> and an <Input size="md" /> render with the same
// exact height. `xs` / `xl` are fully supported across the form/controls family.
export const SIZES = {
  xs: { height: 'var(--size-xs)', fontSize: '0.75rem',   padding: '0 0.75rem',  gap: '0.25rem',  borderRadius: 'var(--radius-sm)', iconSize: 14, spinner: 12 },
  sm: { height: 'var(--size-sm)', fontSize: '0.8125rem', padding: '0 1rem',     gap: '0.375rem', borderRadius: 'var(--radius-md)', iconSize: 16, spinner: 14 },
  md: { height: 'var(--size-md)', fontSize: '0.875rem',  padding: '0 1.125rem', gap: '0.5rem',   borderRadius: 'var(--radius-md)', iconSize: 18, spinner: 16 },
  lg: { height: 'var(--size-lg)', fontSize: '0.9375rem', padding: '0 1.375rem', gap: '0.5rem',   borderRadius: 'var(--radius-md)', iconSize: 20, spinner: 18 },
  xl: { height: 'var(--size-xl)', fontSize: '1rem',      padding: '0 1.625rem', gap: '0.5rem',   borderRadius: 'var(--radius-md)', iconSize: 22, spinner: 20 }
}

export type ControlSize = keyof typeof SIZES
export type ButtonSize = ControlSize | 'default' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg' | 'icon-xl'
export type ButtonTone = 'default' | 'danger'

const COMPACT_PADDING: Record<ControlSize, string> = {
  xs: '0 0.375rem',
  sm: '0 0.5rem',
  md: '0 0.75rem',
  lg: '0 1rem',
  xl: '0 1.25rem'
}

// BUTTON (Subtle Depth design)
export interface ButtonAppearanceProps {
  /** @default 'primary' */
  variant?: ButtonVariant | null
  /** Semantic tone. When omitted, danger and destructive use the danger tone. */
  tone?: ButtonTone
  /** @default 'md' */
  size?: ButtonSize | null
  /** @default false */
  loading?: boolean
  /** Side of the label where the spinner replaces the icon while loading. @default 'start' */
  loadingPosition?: 'start' | 'end'
  icon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
  compact?: boolean
  /** @default false */
  gradient?: boolean
  children?: ReactNode
}

export interface ButtonProps extends ButtonAppearanceProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {}
export interface ButtonLinkProps extends ButtonAppearanceProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  href: string
  disabled?: boolean
}

interface SurfaceProps extends ButtonProps {
  render?: (attributes: ButtonHTMLAttributes<HTMLButtonElement>) => ReactNode
}

/** Shares theme and interaction styling with native and third-party button elements. */
export function getButtonPresentation({
  variant: selectedVariant, tone, size: selectedSize, loading = false, loadingPosition = 'start', icon, rightIcon,
  fullWidth, compact, gradient = false, children,
}: ButtonAppearanceProps, interaction: { hovered: boolean; pressed: boolean; disabled: boolean }) {
  const size = selectedSize ?? 'md'
  const variant = selectedVariant ?? 'primary'
  const { hovered, pressed, disabled: isDisabled } = interaction
  const destructive = variant === 'danger' || variant === 'destructive' || tone === 'danger'
  const appearance = variant === 'default' || variant === 'destructive' || variant === 'danger' ? 'primary' : variant
  const toneText = destructive ? 'var(--error-text)' : 'var(--brand-text)'

  const iconOnly = size === 'icon' || size.startsWith('icon-')
  const dimension = size === 'default' || size === 'icon' ? 'md' : iconOnly ? size.slice(5) as ControlSize : size as ControlSize
  const s = SIZES[dimension]
  const spinner = loading && <SpinnerIcon width={s.spinner} height={s.spinner} aria-hidden="true" role="presentation" />
  const fillBorder = hovered && !isDisabled ? '1px solid color-mix(in srgb, currentColor 26%, transparent)' : '1px solid rgba(0,0,0,0.1)'
  const elevation = hovered && !isDisabled ? 'var(--shadow-button-hover)' : 'var(--shadow-button)'
  const fillShadow = pressed && !isDisabled ? 'inset 0 1px 3px rgba(0,0,0,0.2)' : elevation
  const surfaceTint = isDisabled ? 0 : pressed ? 32 : hovered ? 20 : 0
  function surfaceColor(fill: string, shade: string) {
    return surfaceTint ? `color-mix(in srgb, ${fill}, var(${shade}, black) ${surfaceTint}%)` : fill
  }

  const getVariantStyle = (): CSSProperties => {
    const base: CSSProperties = {}

    switch (appearance) {
      case 'primary':
        Object.assign(base, {
          backgroundColor: destructive
            ? surfaceColor('var(--danger-button-fill, #b91c1c)', '--button-danger-shade')
            : surfaceColor('var(--brand-fill)', '--button-primary-shade'),
          color: destructive ? '#fff' : 'var(--brand-on-primary)',
          border: fillBorder,
          boxShadow: fillShadow,
          fontWeight: 600
        })
        break

      case 'secondary':
        Object.assign(base, {
          backgroundColor: pressed && !isDisabled
            ? 'color-mix(in srgb, var(--text-primary) 10%, var(--bg-primary))'
            : hovered && !isDisabled
              ? 'color-mix(in srgb, var(--text-primary) 7%, var(--bg-primary))'
              : 'color-mix(in srgb, var(--text-primary) 3%, var(--bg-primary))',
          color: destructive ? toneText : 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          boxShadow: pressed && !isDisabled
            ? 'inset 0 1px 3px rgba(0,0,0,0.1)'
            : elevation,
          fontWeight: 500
        })
        break

      case 'outline':
        Object.assign(base, {
          backgroundColor: 'transparent',
          color: destructive || (hovered && !isDisabled) ? toneText : 'var(--text-secondary)',
          border: `1px solid ${destructive ? toneText : hovered && !isDisabled ? 'var(--focus-ring)' : 'var(--border-color)'}`,
          boxShadow: pressed && !isDisabled
            ? 'inset 0 1px 3px rgba(0,0,0,0.08)'
            : 'none'
        })
        break

      case 'ghost':
        // Uses --bg-subtle (neutral white/4%) for hover so a ghost Button
        // sitting inside a Card variant="subtle" does NOT merge visually -
        // the two surfaces have distinct backgrounds.
        Object.assign(base, {
          backgroundColor: hovered && !isDisabled ? 'var(--bg-subtle)' : 'var(--button-ghost-bg, transparent)',
          color: destructive ? toneText : hovered && !isDisabled ? 'var(--text-primary)' : 'var(--text-secondary)',
          border: '1px solid transparent',
          boxShadow: 'none'
        })
        break

      case 'link':
        // `link` is meant to flow as inline text. Strip horizontal padding
        // and the button's fixed height so the label sits flush with the
        // surrounding type (no 16px shift to the right when placed in a
        // Card body). Click area follows the label + icon natural size.
        Object.assign(base, {
          backgroundColor: 'transparent',
          color: toneText,
          border: '1px solid transparent',
          boxShadow: 'none',
          textDecoration: hovered && !isDisabled ? 'underline' : 'none',
          padding: 0,
          height: 'auto',
          minHeight: 0,
          justifyContent: 'flex-start'
        })
        break
    }

    return base
  }

  const variantStyle = getVariantStyle()

  const gradientBg = appearance === 'primary'
    ? `linear-gradient(135deg in srgb-linear, ${surfaceColor('var(--brand-gradient-from)', '--button-gradient-start-shade')}, ${surfaceColor('var(--brand-gradient-to)', '--button-gradient-end-shade')})`
    : 'linear-gradient(135deg in srgb-linear, var(--brand-gradient-from), var(--brand-gradient-to))'
  const gradientText = 'linear-gradient(135deg in srgb-linear, var(--brand-text), var(--brand-gradient-text-to))'
  const gradientActive = gradient && !destructive && (appearance === 'primary' || appearance === 'outline' || appearance === 'ghost')
  const useGradientText = gradientActive && (variant === 'ghost' || (variant === 'outline' && !(hovered && !isDisabled)))

  if (gradientActive) {
    if (variant === 'outline') {
      if (hovered && !isDisabled) {
        Object.assign(variantStyle, {
          background: gradientBg,
          backgroundColor: undefined,
          color: 'var(--brand-on-primary)',
          border: '1px solid transparent',
          boxShadow: fillShadow,
          fontWeight: 600,
          textDecoration: 'none'
        })
      } else {
        Object.assign(variantStyle, {
          background: `linear-gradient(var(--bg-primary), var(--bg-primary)) padding-box, ${gradientBg} border-box`,
          backgroundColor: undefined,
          color: 'var(--brand-text)',
          border: '1px solid transparent',
          boxShadow: 'none',
          fontWeight: 600,
          textDecoration: 'none'
        })
      }
    } else if (variant === 'ghost') {
      Object.assign(variantStyle, {
        backgroundColor: hovered && !isDisabled ? 'var(--bg-subtle)' : 'transparent',
        color: 'var(--brand-text)',
        border: '1px solid transparent',
        boxShadow: 'none',
        fontWeight: 600
      })
    } else {
      Object.assign(variantStyle, {
        background: gradientBg,
        backgroundColor: undefined,
        color: 'var(--brand-on-primary)',
        border: fillBorder,
        boxShadow: fillShadow,
        fontWeight: 600,
        textDecoration: 'none'
      })
    }
  }

  return {
    style: {
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: s.gap,
      borderRadius: s.borderRadius, fontWeight: variantStyle.fontWeight || 500, fontFamily: 'inherit',
      cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.5 : 1,
      transition: 'background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      width: fullWidth ? '100%' : 'fit-content', boxSizing: 'border-box', lineHeight: 1,
      height: s.height, padding: compact ? COMPACT_PADDING[dimension] : s.padding, fontSize: s.fontSize,
      ...variantStyle,
      ...(iconOnly && { width: s.height, height: s.height, padding: 0, flexShrink: 0, justifyContent: 'center' }),
    } satisfies CSSProperties,
    children: iconOnly && loading ? <>
      {spinner}
      <span style={{ position: 'absolute', width: 1, height: 1, clipPath: 'inset(50%)', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        {[icon, children, rightIcon].map((node, slot) => {
          if (!node || (isValidElement<HTMLAttributes<HTMLElement>>(node) && String(node.props['aria-hidden']) === 'true')) return null
          return <span key={slot}>{node}</span>
        })}
      </span>
    </> : <>
      {loading && loadingPosition === 'start' ? spinner : icon && (
        <span style={{ display: 'flex', fontSize: s.iconSize }}>{icon}</span>
      )}
      {useGradientText ? (
        <span style={{
          background: gradientText,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent'
        }}>
          {children}
        </span>
      ) : children}
      {loading && loadingPosition === 'end' ? spinner : rightIcon && (
        <span style={{ display: 'flex', fontSize: s.iconSize }}>{rightIcon}</span>
      )}
    </>,
  }
}

export const ButtonSurface = forwardRef<HTMLButtonElement, SurfaceProps>(function ButtonSurface({
  variant, tone, size, loading, loadingPosition, icon, rightIcon, fullWidth, compact, gradient, children, disabled,
  render, style, ...props
}, ref) {
  const { hovered, pressed, bind } = useInteractionState()
  const interaction = composeInteractionBindings(bind, props)
  const inactive = !!(disabled || loading)
  const view = getButtonPresentation({ variant, tone, size, loading, loadingPosition, icon, rightIcon, fullWidth, compact, gradient, children },
    { hovered, pressed, disabled: inactive })
  const attributes: ButtonHTMLAttributes<HTMLButtonElement> & { 'data-forge-focus-control': string } = {
    'data-forge-focus-control': '',
    ...props, ...interaction, disabled: inactive, 'aria-busy': loading || props['aria-busy'],
    onKeyDown: event => {
      props.onKeyDown?.(event)
      if (!inactive && !event.defaultPrevented && (event.key === 'Enter' || (event.key === ' ' && !event.currentTarget.matches('a[href]')))) bind.onMouseDown()
    },
    onKeyUp: event => {
      if (event.key === 'Enter' || event.key === ' ') bind.onMouseUp()
      props.onKeyUp?.(event)
    },
    style: { ...view.style, ...style }, children: view.children,
  }
  return render ? <>{render(attributes)}</> : <button {...attributes} ref={ref} />
})

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps | ButtonLinkProps>(function Button(props, ref) {
  if (!('href' in props)) return <ButtonSurface {...props} ref={ref as Ref<HTMLButtonElement>} />
  const { href, target, rel, download, hrefLang, referrerPolicy, ping, media, type, onClick, ...rest } = props
  return <ButtonSurface {...rest as ButtonProps} render={({ disabled, ...attributes }) => <a
    {...attributes as HTMLAttributes<HTMLAnchorElement>} ref={ref as Ref<HTMLAnchorElement>}
    href={disabled ? undefined : href} target={target} rel={rel} download={download} hrefLang={hrefLang}
    referrerPolicy={referrerPolicy} ping={ping} media={media} type={type}
    role={disabled ? 'link' : props.role} aria-disabled={disabled || props['aria-disabled']}
    tabIndex={disabled ? -1 : props.tabIndex} style={{ textDecoration: 'none', ...attributes.style }}
    onClick={disabled ? event => { event.preventDefault(); event.stopPropagation() } : onClick} />} />
}) as {
  (props: ButtonLinkProps & React.RefAttributes<HTMLAnchorElement>): React.ReactElement
  (props: ButtonProps & React.RefAttributes<HTMLButtonElement>): React.ReactElement
}
