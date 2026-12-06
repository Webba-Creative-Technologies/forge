import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Keyboard, KeyboardContext } from 'react-aria-components/Keyboard'
import type { KbdProps } from '../components/Typography'
import '../styles/kbd.css'

type KeyboardProps = ComponentPropsWithoutRef<typeof Keyboard>
type AriaKbdProps = KeyboardProps & Pick<KbdProps, 'size' | 'variant'>
export const Kbd = forwardRef<HTMLElement, AriaKbdProps>(function Kbd({ size = 'md', variant = 'default', ...props }, ref) {
  const named = props['aria-label'] || props['aria-labelledby']
  return <Keyboard dir={undefined} role={named ? 'img' : undefined} ref={ref} data-forge-part="kbd" data-size={size} data-variant={variant} {...props} />
})
export const KbdGroup = forwardRef<HTMLElement, KeyboardProps>(function KbdGroup({ children, ...props }, ref) {
  const named = props['aria-label'] || props['aria-labelledby']
  return <Keyboard dir={undefined} role={named ? 'group' : undefined} ref={ref} data-forge-part="kbd-group" {...props}>
    {/* A menu describes this whole chord. Its generated ID belongs to the group alone. */}
    <KeyboardContext.Provider value={null}>{children}</KeyboardContext.Provider>
  </Keyboard>
})
