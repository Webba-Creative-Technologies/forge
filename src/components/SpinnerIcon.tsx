import { forwardRef, type SVGProps } from 'react'
import '../styles/spinner.css'

export interface SpinnerIconProps extends SVGProps<SVGSVGElement> {
  thickness?: number
}

/** A current-color loading indicator. Supplying SVG children replaces the default ring. */
export const SpinnerIcon = forwardRef<SVGSVGElement, SpinnerIconProps>(function SpinnerIcon({ children, thickness = 2, ...props }, ref) {
  return <svg ref={ref} data-slot="spinner" viewBox="0 0 24 24" fill="none" width={16} height={16}
    role="status" aria-label="Loading" {...props}>
    {children ?? <><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".2" strokeWidth={thickness} />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={thickness} strokeLinecap="round" /></>}
  </svg>
})
