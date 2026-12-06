import { Children, cloneElement, forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react'
import { Progress as P } from 'radix-ui'
import '../styles/progress.css'

export type ProgressProps = ComponentPropsWithoutRef<typeof P.Root>
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress({ children, value, max = 100, asChild, ...props }, ref) {
  const maximum = Number.isFinite(max) && max > 0 ? max : 100
  const current = value != null && Number.isFinite(value) && value >= 0 && value <= maximum ? value : null
  const fill = <P.Indicator data-slot="progress-indicator" data-indeterminate={current == null || undefined} style={{ width: current == null ? undefined : current / maximum * 100 + '%' }} />
  const child = asChild ? Children.only(children) as ReactElement<{ children?: ReactNode }> : undefined
  return <P.Root {...props} asChild={asChild} ref={ref} value={current} max={maximum} data-slot="progress-track" data-forge-part="progress">
    {child ? cloneElement(child, {}, child.props.children, fill) : <>{children}{fill}</>}
  </P.Root>
})
