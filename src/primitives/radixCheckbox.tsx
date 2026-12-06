import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Checkbox as Primitive } from 'radix-ui'
import { CheckboxGlyph, ExpressiveCheckboxGlyph, type CheckboxAnimation } from './checkboxGlyph'

export const Checkbox = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Primitive.Root> & { animation?: CheckboxAnimation }>(function Checkbox({ children, animation = 'default', ...props }, ref) {
  return <Primitive.Root {...props} ref={ref} data-forge-part="primitive-checkbox" data-animation={animation}>
    {children ?? (animation === 'expressive' ? <ExpressiveCheckboxGlyph /> : <Primitive.Indicator><CheckboxGlyph /></Primitive.Indicator>)}
  </Primitive.Root>
})
