import type { ButtonAppearanceProps } from '../components/Button'

// Pick only Forge styling options so the primitive receives its own native options unchanged.
export function splitButtonAppearance<T extends Partial<Omit<ButtonAppearanceProps, 'children'>>>({
  variant, tone, size, loading, loadingPosition, icon, rightIcon, fullWidth, compact, gradient, ...native
}: T) {
  return { appearance: { variant, tone, size, loading, loadingPosition, icon, rightIcon, fullWidth, compact, gradient }, native }
}
