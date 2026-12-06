import { createElement, forwardRef, type CSSProperties, type ElementType } from 'react'

type PartStyle = CSSProperties | ((state: unknown) => CSSProperties)

/** Forward native props and refs, including a backend's state-dependent style callback. */
export function styledPart<Component extends ElementType>(
  primitive: Component,
  name: string,
  baseStyle: CSSProperties,
  defaults?: Record<string, unknown>,
  useAttributes?: () => Record<string, unknown>
): Component {
  const Part = forwardRef<HTMLElement, { style?: PartStyle }>(({ style, ...props }, ref) => {
    const merged = typeof style === 'function'
      ? (state: unknown) => ({ ...baseStyle, ...style(state) })
      : { ...baseStyle, ...style }
    return createElement(primitive as ElementType, {
      ...defaults, ...useAttributes?.(), ...props, ref, style: merged, 'data-forge-part': name
    })
  })
  Part.displayName = name
  // Preserve the original callable signature, including generics and discriminated prop unions.
  return Part as unknown as Component
}
