import { createContext, forwardRef, useCallback, useContext, type ComponentProps, type ComponentPropsWithoutRef, type ForwardedRef } from 'react'
import { Select as DataSelect, type SelectProps as DataSelectProps } from './Input'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { Select as CompoundSelect, SelectTrigger as Trigger } from '../primitives/radixSelect'

export type { SelectProps } from './Input'
export type CompoundSelectProps = ComponentProps<typeof CompoundSelect> & { options?: never }

const TriggerRef = createContext<ForwardedRef<HTMLButtonElement>>(null)

/** Use options for Forge's data-driven control or children for a compound select. */
export const Select = forwardRef<HTMLButtonElement, DataSelectProps | CompoundSelectProps>(function Select(props, ref) {
  if (props.options !== undefined) return <DataSelect {...props} ref={ref} />
  return <TriggerRef.Provider value={ref}><CompoundSelect {...props} /></TriggerRef.Provider>
})

export const SelectTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Trigger>>(function SelectTrigger(props, ref) {
  const { attach: attachRoot } = useForwardedElement(useContext(TriggerRef))
  const { attach: attachTrigger } = useForwardedElement(ref)
  const attach = useCallback((element: HTMLButtonElement | null) => {
    attachRoot(element)
    attachTrigger(element)
  }, [attachRoot, attachTrigger])
  return <Trigger {...props} ref={attach} />
})
