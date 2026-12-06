import type { CSSProperties } from 'react'

import '../styles/panel-header.css'

type PanelAnchor = 'edge' | 'content'

export interface PanelPresentationProps {
  /** Anchor the header close control to the right panel edge or centered body column. */
  closePosition?: PanelAnchor
  /** Anchor the heading and description to the left panel edge or centered body column. */
  titlePosition?: PanelAnchor
  /** Dock the panel to its edge or leave a gutter around it. @default 'docked' */
  variant?: 'docked' | 'floating'
  /** Panel width in pixels or CSS units, up to 100% of the available space. */
  width?: number | string
}

export function panelHeaderAttributes(closePosition?: PanelAnchor, titlePosition?: PanelAnchor) {
  if (!closePosition && !titlePosition) return {}
  return {
    'data-panel-header-layout': '',
    'data-close-position': closePosition ?? 'content',
    'data-title-position': titlePosition ?? 'content'
  }
}

export type SheetSide = 'top' | 'right' | 'bottom' | 'left'

export interface SheetPresentationProps extends PanelPresentationProps {
  /** Viewport edge for a composed sheet. @default 'right' */
  side?: SheetSide
}

type PanelStyle<State> = CSSProperties | ((state: State) => CSSProperties | undefined)

export function panelWidthStyle(width: PanelPresentationProps['width'], style?: CSSProperties): CSSProperties | undefined
export function panelWidthStyle<State>(width: PanelPresentationProps['width'], style?: PanelStyle<State>): PanelStyle<State> | undefined
export function panelWidthStyle<State>(width: PanelPresentationProps['width'], style?: PanelStyle<State>) {
  if (width === undefined) return style
  if (typeof style === 'function') return (state: State) => ({ width, ...style(state) })
  return { width, ...style }
}
