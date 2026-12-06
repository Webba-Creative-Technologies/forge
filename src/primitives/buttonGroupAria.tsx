import { forwardRef, type ComponentRef } from 'react'
import { Separator, type SeparatorProps } from 'react-aria-components'
export { ButtonGroupText } from '../components/ButtonGroup'

export const ButtonGroupSeparator = forwardRef<ComponentRef<typeof Separator>, SeparatorProps>(function ButtonGroupSeparator({ orientation = 'vertical', ...props }, ref) {
  return <Separator {...props} ref={ref} orientation={orientation} data-forge-part="button-group-separator" data-orientation={orientation} />
})
