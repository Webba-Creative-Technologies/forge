import type { CSSProperties } from 'react'

export interface CommandAppearanceProps {
  /** Sets the text size and row spacing. */
  size?: 'sm' | 'md' | 'lg'
  /** A preset, pixel width, or CSS length. Constrained to the available space. */
  width?: CSSProperties['width']
  /** Optional credit displayed below the results, for example "AI" or "By Webba". */
  attribution?: string
}

const widths: Record<string, string> = { sm: '20rem', md: '30rem', lg: '40rem' }
export function commandWidth(width: CommandAppearanceProps['width']) {
  return width === 'sm' || width === 'md' || width === 'lg' ? widths[width] : width
}

export function CommandCredit({ text }: { text: string }) {
  return <div data-forge-part="command-attribution">{text}</div>
}
