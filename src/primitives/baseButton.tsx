import { forwardRef } from 'react'
import { Button as Base } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { ButtonSurface, type ButtonAppearanceProps } from '../components/Button'
import { splitButtonAppearance } from './buttonAppearance'

type Props = Base.Props & Partial<Omit<ButtonAppearanceProps, 'children'>>

export const Button = forwardRef<HTMLElement, Props>(function Button(props, ref) {
  const { appearance, native: { style, disabled, children, render, className, nativeButton, focusableWhenDisabled, ...native } } = splitButtonAppearance(props)
  return <ButtonSurface {...appearance} disabled={disabled} render={({ style: forge, ...surface }) => {
    const attrs = mergeProps<'button'>(surface, native)
    return <Base {...attrs} render={render} className={className} nativeButton={nativeButton} focusableWhenDisabled={focusableWhenDisabled} ref={ref} disabled={disabled || appearance.loading}
      style={typeof style === 'function' ? state => ({ ...forge, ...style(state) }) : { ...forge, ...style }} />
  }}>{children}</ButtonSurface>
})
