import { DirectionProvider as Base, useDirection } from '@base-ui/react/direction-provider'
import { DirectionProvider as ForgeDirectionProvider } from '../components/Direction'
export { useDirection }

export function DirectionProvider({ direction = 'ltr', children }: Base.Props) {
  return <Base direction={direction}><ForgeDirectionProvider direction={direction}>{children}</ForgeDirectionProvider></Base>
}
