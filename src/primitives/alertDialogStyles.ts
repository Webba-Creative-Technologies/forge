import type { CSSProperties } from 'react'
import { Z_INDEX } from '../constants'

type SurfaceStyle<State> = CSSProperties | ((state: State) => CSSProperties | undefined)

// The peer may calculate its surface style from transition state on each render.
export function withAlertDialogWidth(width: CSSProperties['width'], style?: CSSProperties): CSSProperties | undefined
export function withAlertDialogWidth<State>(width: CSSProperties['width'], style?: SurfaceStyle<State>): SurfaceStyle<State> | undefined
export function withAlertDialogWidth<State>(width: CSSProperties['width'], style?: SurfaceStyle<State>) {
  if (width === undefined) return style
  return typeof style === 'function' ? (state: State) => ({ ...style(state), width }) : { ...style, width }
}

export const overlayStyle: CSSProperties = {
  position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,.5)', zIndex: Z_INDEX.modalBackdrop
}
export const contentStyle: CSSProperties = {
  position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: Z_INDEX.modal,
  maxHeight: 'calc(100dvh - 2 * var(--spacing-md))', display: 'flex', flexDirection: 'column',
  overflow: 'auto', overscrollBehavior: 'contain', backgroundColor: 'var(--bg-secondary)',
  color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-modal)'
}
export const titleStyle: CSSProperties = {
  margin: 0, fontSize: '1.0625rem', lineHeight: 1.4, fontWeight: 600, overflowWrap: 'anywhere'
}
export const descriptionStyle: CSSProperties = {
  margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, overflowWrap: 'anywhere'
}
