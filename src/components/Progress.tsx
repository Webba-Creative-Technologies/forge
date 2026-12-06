import { createContext, forwardRef, useContext, useId, useState, type HTMLAttributes, type ReactNode } from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import '../styles/progress.css'

interface ProgressState {
  percentage?: number
  valueText?: string
  setLabelId?: (value: string | undefined) => void
}

export const ProgressContext = createContext<ProgressState>({})
export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** A null value indicates ongoing work with an unknown completion time. */
  value: number | null
  min?: number
  max?: number
  locale?: Intl.LocalesArgument
  children?: ReactNode
  /** Disable the automatic track to render a custom ProgressTrack. */
  showTrack?: boolean
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress({
  value, min = 0, max = 100, children, locale, showTrack = true, 'aria-valuetext': text, ...props
}, ref) {
  const [labelId, setLabelId] = useState<string>()
  const low = Number.isFinite(min) ? min : 0
  const high = Number.isFinite(max) && max > low ? max : low + 100
  const current = value == null || !Number.isFinite(value) ? undefined : Math.min(high, Math.max(low, value))
  const percentage = current == null ? undefined : (current - low) / (high - low) * 100
  const valueText = text ?? (percentage == null ? undefined : new Intl.NumberFormat(locale, { style: 'percent' }).format(percentage / 100))
  return <ProgressContext.Provider value={{ percentage, valueText, setLabelId }}>
    <div role="progressbar" aria-labelledby={labelId} aria-valuemin={low} aria-valuemax={high} aria-valuenow={current}
      aria-valuetext={valueText} {...props} ref={ref} data-slot="progress">
      {children}{showTrack && <ProgressTrack><ProgressIndicator /></ProgressTrack>}
    </div>
  </ProgressContext.Provider>
})

export const ProgressTrack = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function ProgressTrack(props, ref) {
  return <span {...props} ref={ref} data-slot="progress-track" />
})

export const ProgressIndicator = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function ProgressIndicator({ style, ...props }, ref) {
  const { percentage } = useContext(ProgressContext)
  return <span {...props} ref={ref} data-slot="progress-indicator" data-indeterminate={percentage == null || undefined} style={{ width: percentage == null ? undefined : percentage + '%', ...style }} />
})

export const ProgressLabel = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function ProgressLabel({ id, ...props }, ref) {
  const fallback = useId()
  const labelId = id ?? fallback
  const { setLabelId } = useContext(ProgressContext)
  useBrowserLayoutEffect(() => {
    setLabelId?.(labelId)
    return () => setLabelId?.(undefined)
  }, [labelId, setLabelId])
  return <span {...props} ref={ref} id={labelId} data-slot="progress-label" />
})

export interface ProgressValueProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  children?: (formattedValue: string) => ReactNode
}
export const ProgressValue = forwardRef<HTMLSpanElement, ProgressValueProps>(function ProgressValue({ children, ...props }, ref) {
  const { valueText } = useContext(ProgressContext)
  return <span aria-hidden="true" {...props} ref={ref} data-slot="progress-value">{valueText != null && children ? children(valueText) : valueText}</span>
})
