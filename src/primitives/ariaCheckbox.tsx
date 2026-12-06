import { forwardRef } from 'react'
import { Checkbox as Primitive, composeRenderProps, type CheckboxProps } from 'react-aria-components'
import { CheckboxGlyph, ExpressiveCheckboxGlyph, type CheckboxAnimation } from './checkboxGlyph'

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps & { animation?: CheckboxAnimation }>(function Checkbox({ children, animation = 'default', ...props }, ref) {
  return <Primitive {...props} ref={ref} data-forge-part="aria-checkbox">
    {composeRenderProps(children, (content, state) => <>
      <span aria-hidden="true" data-forge-part="primitive-checkbox" data-animation={animation} data-disabled={state.isDisabled || undefined} data-selected={state.isSelected || state.isIndeterminate || undefined}
        data-indeterminate={state.isIndeterminate || undefined}>{animation === 'expressive' ? <ExpressiveCheckboxGlyph /> : (state.isSelected || state.isIndeterminate) && <CheckboxGlyph />}</span>
      {content}
    </>)}
  </Primitive>
})
