import { forwardRef } from 'react'
import { Label, ProgressBar, type ProgressBarProps } from 'react-aria-components'
import { ProgressContext, ProgressIndicator, ProgressTrack } from '../components/Progress'
import { styledPart } from './styledPart'
export { ProgressTrack, ProgressIndicator, ProgressValue, type ProgressValueProps } from '../components/Progress'

export const ProgressLabel: typeof Label = styledPart(Label, 'progress-label', {}, { 'data-slot': 'progress-label' })
export interface ProgressProps extends ProgressBarProps { showTrack?: boolean }

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress({ children, showTrack = true, ...props }, ref) {
  return <ProgressBar {...props} ref={ref} data-slot="progress">{state =>
    <ProgressContext.Provider value={{ valueText: state.valueText, percentage: state.isIndeterminate ? undefined : state.percentage }}>
      {typeof children === 'function' ? children(state) : children}
      {showTrack && <ProgressTrack><ProgressIndicator /></ProgressTrack>}
    </ProgressContext.Provider>
  }</ProgressBar>
})
