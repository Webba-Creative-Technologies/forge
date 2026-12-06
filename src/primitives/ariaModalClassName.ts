import type { ComponentPropsWithoutRef } from 'react'
import type { Modal } from 'react-aria-components/Modal'

type ModalClass = ComponentPropsWithoutRef<typeof Modal>['className']

export function modalClassName(surface: string | undefined, slot: ModalClass): ModalClass {
  if (!surface) return slot
  if (!slot) return surface
  if (typeof slot === 'function') return state => [surface, slot(state)].filter(Boolean).join(' ')
  return surface + ' ' + slot
}
