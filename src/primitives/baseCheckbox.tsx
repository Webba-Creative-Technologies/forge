import { forwardRef } from 'react'
import { Checkbox as Primitive } from '@base-ui/react/checkbox'
import { CheckboxGlyph, ExpressiveCheckboxGlyph, type CheckboxAnimation } from './checkboxGlyph'

export const Checkbox = forwardRef<HTMLElement, Primitive.Root.Props & { animation?: CheckboxAnimation }>(function Checkbox({ children, animation = 'default', ...props }, ref) {
  return <Primitive.Root {...props} ref={ref} data-forge-part="primitive-checkbox" data-animation={animation}>
    {children ?? (animation === 'expressive' ? <ExpressiveCheckboxGlyph /> : <Primitive.Indicator><CheckboxGlyph /></Primitive.Indicator>)}
  </Primitive.Root>
})
