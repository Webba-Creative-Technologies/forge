import { cloneElement, createElement, isValidElement, useMemo, version, type ComponentPropsWithRef, type ReactElement, type Ref } from 'react'

type Tag = keyof React.JSX.IntrinsicElements
type Attributes = Record<string, unknown>
type Renderer<State> = ReactElement | ((attributes: Attributes, state: State) => ReactElement | null)
export type ForgePartProps<T extends Tag, State = Record<string, unknown>> = ComponentPropsWithRef<T> & { render?: Renderer<State> }

function connect(ref: Ref<unknown> | undefined, node: unknown): (() => void) | undefined {
  if (!ref) return
  if (typeof ref === 'function') {
    const cleanup: unknown = ref(node)
    if (typeof cleanup === 'function') return cleanup as () => void
    return () => { ref(null) }
  }
  const holder = ref as { current: unknown }
  holder.current = node
  return () => { holder.current = null }
}

/** Render a native Forge part, a replacement element, or a render callback. */
export function useForgePart<T extends Tag, State = Record<string, unknown>>(tag: T, render: Renderer<State> | undefined,
  props: ComponentPropsWithRef<T> & { [key: `data-${string}`]: unknown }, state?: State) {
  const replacement = isValidElement<Attributes>(render) ? render : undefined
  const original = replacement?.props
  const childRef = replacement && (Number.parseInt(version) >= 19 ? original?.ref : (replacement as { ref?: Ref<unknown> }).ref)
  const outerRef = props.ref as Ref<unknown> | undefined
  const ref = useMemo(() => {
    if (!childRef || childRef === outerRef) return outerRef ?? childRef
    if (!outerRef) return childRef
    let release: (() => void)[] = []
    return (node: unknown) => {
      for (const detach of release) detach()
      release = node ? [connect(outerRef, node), connect(childRef as Ref<unknown>, node)].filter((fn): fn is () => void => !!fn) : []
    }
  }, [outerRef, childRef])

  const attributes: Attributes = { ...props }
  if (typeof render === 'function') return render(attributes, state ?? {} as State)
  if (!replacement || !original) return createElement(tag, attributes)
  if (ref) attributes.ref = ref
  if (props.className && original.className) attributes.className = [props.className, original.className].join(' ')
  if (props.style || original.style) attributes.style = { ...props.style, ...(original.style as object) }
  for (const name of Object.keys(original)) {
    const handler = attributes[name]
    const custom = original[name]
    if (/^on[A-Z]/.test(name) && typeof handler === 'function' && typeof custom === 'function' && custom !== handler) {
      attributes[name] = (event: { defaultPrevented?: boolean }) => {
        custom(event)
        if (!event.defaultPrevented) handler(event)
      }
    }
  }
  return cloneElement(replacement, attributes)
}
