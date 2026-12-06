import { forwardRef } from 'react'
import { NativeSelect as ForgeSelect, type NativeSelectProps as ForgeSelectProps } from '../components/NativeSelect'
export { NativeSelectOption, NativeSelectOptGroup } from '../components/NativeSelect'

export interface NativeSelectProps extends ForgeSelectProps {
  inputClassName?: string
}

/** Registry selectors size to their options. Class names target the wrapper. */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect({
  size = 'default', fullWidth = false, className, inputClassName, containerClassName, style, ...props
}, ref) {
  return <ForgeSelect {...props} ref={ref} fullWidth={fullWidth} size={size}
    containerClassName={[className, containerClassName].filter(Boolean).join(' ') || undefined} className={inputClassName}
    style={size === 'sm' && !props.multiple && !(props.visibleRows && props.visibleRows > 1) ? { height: 'var(--size-xs)', ...style } : style} />
})
