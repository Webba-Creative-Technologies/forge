import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { AspectRatio as Radix } from 'radix-ui'

export interface AspectRatioProps extends ComponentPropsWithoutRef<typeof Radix.Root> {
  maxW?: number | string
}

export const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(
  { ratio = 1, maxW, ...props }, ref
) {
  const frame = <Radix.Root {...props} ref={ref} data-slot="aspect-ratio"
    ratio={Number.isFinite(ratio) && ratio > 0 ? ratio : 1} />
  // Radix owns the ratio on an outer wrapper. A maximum width must constrain that wrapper.
  return maxW === undefined ? frame : <div style={{ width: '100%', maxWidth: maxW }}>{frame}</div>
})
