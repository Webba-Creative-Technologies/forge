import type { ButtonAppearanceProps } from '../components/Button'
import { buttonVariants } from '../components/variantClasses'

export interface CollapsibleTriggerAppearance extends Pick<ButtonAppearanceProps, 'size' | 'fullWidth'> {
  /** Appearance of the trigger when Forge supplies the button. @default 'secondary' */
  variant?: ButtonAppearanceProps['variant']
}

export function collapsibleTriggerClasses({ variant = 'secondary', size, fullWidth }: CollapsibleTriggerAppearance, className?: string) {
  return buttonVariants({ variant, size, className: [fullWidth && 'forge-collapsible-full-width', className] })
}
