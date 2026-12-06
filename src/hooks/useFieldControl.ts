import { useEffect, useId, useRef, useState, type ChangeEvent, type ForwardedRef, type RefObject } from 'react'
import { useForwardedElement } from './useForwardedElement'

export function useFieldIds(id?: string) {
  const generatedId = useId()
  return {
    id: id ?? generatedId,
    labelId: `${generatedId}-label`,
    hintId: `${generatedId}-hint`,
    errorId: `${generatedId}-error`
  }
}

export function mergeDescriptions(...ids: (string | undefined)[]) {
  return [...new Set(ids.flatMap(id => id?.split(/\s+/).filter(Boolean) ?? []))].join(' ') || undefined
}

type NativeField = HTMLButtonElement | HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLFieldSetElement

export function useNativeReset<T extends NativeField>(ref: RefObject<T>, reset: (control: T) => void) {
  const resetRef = useRef(reset)
  resetRef.current = reset

  useEffect(() => {
    const document = ref.current?.ownerDocument
    if (!document) return
    let timer: ReturnType<typeof setTimeout> | undefined

    function onReset(event: Event) {
      const control = ref.current
      if (!control || event.target !== control.form) return
      clearTimeout(timer)
      // The browser restores default values after dispatching the cancelable reset event.
      timer = setTimeout(() => {
        if (!event.defaultPrevented && ref.current === control) resetRef.current(control)
      }, 0)
    }

    document.addEventListener('reset', onReset, true)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('reset', onReset, true)
    }
  }, [ref])
}

export function useNativeChecked(
  checked: boolean | undefined,
  defaultChecked: boolean | undefined,
  onChange?: (checked: boolean) => void,
  forwardedRef?: ForwardedRef<HTMLInputElement>
) {
  const { element: ref, attach } = useForwardedElement(forwardedRef)
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false)

  useNativeReset(ref, control => {
    if (checked === undefined) setInternalChecked(control.checked)
    else control.checked = checked
  })

  useEffect(() => {
    const control = ref.current
    if (!control || checked !== undefined || control.type !== 'radio') return
    function checkGroup(event: Event) {
      const other = event.target as HTMLInputElement | null
      if (control?.name && other?.type === 'radio' && other.name === control.name && other.form === control.form) {
        setInternalChecked(control.checked)
      }
    }
    control.ownerDocument.addEventListener('change', checkGroup, true)
    return () => control.ownerDocument.removeEventListener('change', checkGroup, true)
  }, [checked])

  return {
    ref,
    attach,
    selected: checked ?? internalChecked,
    control: {
      checked,
      defaultChecked: checked === undefined ? defaultChecked : undefined,
      onChange(event: ChangeEvent<HTMLInputElement>) {
        const next = event.currentTarget.checked
        if (checked === undefined) setInternalChecked(next)
        onChange?.(next)
      }
    }
  }
}
