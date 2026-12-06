import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Avatar as Primitive } from '@base-ui/react/avatar'
import { avatarSizes, type AvatarProps as ForgeAvatarProps } from '../components/Avatar'
import { styledPart } from './styledPart'

export { AvatarBadge, AvatarGroup, AvatarGroupCount, type AvatarGroupProps } from '../components/Avatar'
export interface AvatarProps extends ComponentPropsWithoutRef<typeof Primitive.Root> {
  size?: ForgeAvatarProps['size']
}
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({ size = 'default', style, ...props }, ref) {
  const { width, height, fontSize } = avatarSizes[size === 'default' ? 'md' : size]
  const geometry = { position: 'relative' as const, display: 'inline-flex', flexShrink: 0, width, height, fontSize }
  return <Primitive.Root {...props} ref={ref} data-forge-part="avatar" data-size={size}
    style={typeof style === 'function' ? state => ({ ...geometry, ...style(state) }) : { ...geometry, ...style }} />
})
export const AvatarImage: typeof Primitive.Image = styledPart(Primitive.Image, 'avatar-image', {})
export const AvatarFallback: typeof Primitive.Fallback = styledPart(Primitive.Fallback, 'avatar-fallback', {})
