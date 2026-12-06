import { forwardRef } from 'react'
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components/Button'
import { Link as AriaLink, type LinkProps } from 'react-aria-components/Link'
import { getButtonPresentation, type ButtonAppearanceProps } from '../components/Button'
import { splitButtonAppearance } from './buttonAppearance'

type Appearance = Omit<ButtonAppearanceProps, 'children'>
type Interaction = { isHovered: boolean; isPressed: boolean; isDisabled: boolean; isPending?: boolean }
function interactions(state: Interaction) {
  return { hovered: state.isHovered, pressed: state.isPressed, disabled: state.isDisabled || !!state.isPending }
}

export const Button = forwardRef<HTMLButtonElement, AriaButtonProps & Appearance>(function Button(props, ref) {
  const { appearance, native: { children, style, ...native } } = splitButtonAppearance(props)
  return <AriaButton data-forge-focus-control="" {...native} ref={ref} isPending={native.isPending || appearance.loading}
    style={state => ({
      ...getButtonPresentation({ ...appearance, children: null }, interactions(state)).style,
      ...(typeof style === 'function' ? style(state) : style),
    })}>
    {state => getButtonPresentation({ ...appearance, loading: state.isPending,
      children: typeof children === 'function' ? children(state) : children }, interactions(state)).children}
  </AriaButton>
})

export const LinkButton = forwardRef<HTMLAnchorElement, LinkProps & Appearance>(function LinkButton(props, ref) {
  const { appearance, native: { children, style, ...native } } = splitButtonAppearance(props)
  return <AriaLink data-forge-focus-control="" {...native} ref={ref} isDisabled={native.isDisabled || appearance.loading}
    style={state => ({
      textDecoration: 'none', ...getButtonPresentation({ ...appearance, children: null }, interactions(state)).style,
      ...(typeof style === 'function' ? style(state) : style),
    })}>
    {state => getButtonPresentation({ ...appearance,
      children: typeof children === 'function' ? children(state) : children }, interactions(state)).children}
  </AriaLink>
})
