import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Label as Primitive, LabelContext } from 'react-aria-components'

function makeLabel(slot: string) {
  return forwardRef<HTMLLabelElement, ComponentPropsWithoutRef<typeof Primitive>>(function FieldLabel(props, ref) {
    const label = <Primitive {...props} ref={ref} data-slot={slot} />
    return props.htmlFor && props.slot === undefined ? <LabelContext.Provider value={null}>{label}</LabelContext.Provider> : label
  })
}

export const FieldLabel = makeLabel('field-label')
export const Label = makeLabel('label')
