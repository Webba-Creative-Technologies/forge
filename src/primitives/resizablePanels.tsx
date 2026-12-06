import { Group, Panel, Separator, type GroupProps, type PanelProps, type SeparatorProps } from 'react-resizable-panels'
import { ResizableGrip } from '../components/ResizableGrip'

export type ResizablePanelGroupProps = GroupProps
export type ResizablePanelProps = PanelProps
export interface ResizableHandleProps extends SeparatorProps { withHandle?: boolean }

export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  return <Group {...props} data-slot="resizable-panel-group" />
}
export function ResizablePanel(props: ResizablePanelProps) {
  return <Panel {...props} data-slot="resizable-panel" />
}
export function ResizableHandle({ withHandle, children, ...props }: ResizableHandleProps) {
  return <Separator {...props} data-slot="resizable-handle">{children ?? (withHandle && <ResizableGrip />)}</Separator>
}
