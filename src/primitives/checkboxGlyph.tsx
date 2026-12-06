import { Checkmark12Regular, Subtract12Regular } from '@fluentui/react-icons'
import '../styles/primitive-checkbox.css'

export function CheckboxGlyph() {
  return <span data-forge-part="checkbox-glyph" aria-hidden="true"><Checkmark12Regular /><Subtract12Regular /></span>
}

export type CheckboxAnimation = 'default' | 'expressive'

export function ExpressiveCheckboxGlyph({ size = 12 }: { size?: number }) {
  return <svg data-forge-part="checkbox-expressive-glyph" aria-hidden="true" focusable="false"
    width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path data-mark="check" pathLength="1" d="m3 8 3.2 3.25L13 4.5" />
    <path data-mark="mixed" pathLength="1" d="M3.5 8h9" />
  </svg>
}
