import { Children, cloneElement, forwardRef, type ReactElement, type ReactNode, type Ref } from 'react'
import { Slot } from 'radix-ui'
import { ButtonSurface, type ButtonProps } from '../components/Button'

type Props = ButtonProps & { asChild?: boolean }

export const Button = forwardRef<HTMLElement, Props>(function Button({ asChild, children, ...props }, ref) {
  if (!asChild) return <ButtonSurface {...props} ref={ref as Ref<HTMLButtonElement>}>{children}</ButtonSurface>
  const child = Children.only(children) as ReactElement<{ children?: ReactNode; href?: string; onClick?: React.MouseEventHandler }>
  return <ButtonSurface {...props} render={({ children: content, disabled, type: _type, ...attrs }) =>
    <Slot.Root {...attrs} ref={ref} onClick={disabled ? undefined : attrs.onClick} aria-disabled={disabled || attrs['aria-disabled']} tabIndex={disabled ? -1 : attrs.tabIndex}>
      {cloneElement(child, disabled ? { href: undefined, onClick: (event: React.MouseEvent) => { event.preventDefault(); event.stopPropagation() } } : {}, content)}
    </Slot.Root>
  }>{child.props.children}</ButtonSurface>
})
