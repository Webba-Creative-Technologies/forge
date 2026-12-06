import { forwardRef } from 'react'
import { Progress as P } from '@base-ui/react/progress'
import { styledPart } from './styledPart'
import '../styles/progress.css'

export interface ProgressProps extends P.Root.Props { showTrack?: boolean }
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress({ children, showTrack = true, ...props }, ref) {
  return <P.Root {...props} ref={ref} data-slot="progress">{children}{showTrack && <ProgressTrack><ProgressIndicator /></ProgressTrack>}</P.Root>
})
export const ProgressTrack: typeof P.Track = styledPart(P.Track, 'progress-track', {}, { 'data-slot': 'progress-track' })
export const ProgressIndicator: typeof P.Indicator = styledPart(P.Indicator, 'progress-indicator', {}, { 'data-slot': 'progress-indicator' })
export const ProgressLabel: typeof P.Label = styledPart(P.Label, 'progress-label', {}, { 'data-slot': 'progress-label' })
export const ProgressValue: typeof P.Value = styledPart(P.Value, 'progress-value', {}, { 'data-slot': 'progress-value' })
