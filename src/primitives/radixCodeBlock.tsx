import { forwardRef, type ComponentPropsWithoutRef as ComponentProps } from 'react'
import { CodeBlockSurface, useCodeClipboard, type CodeBlockProps } from '../components/CodeBlock'
import { Button } from './radixButton'

type CopyProps = Omit<ComponentProps<typeof Button>, 'value' | 'children' | 'variant' | 'size'> & {
  variant?: ComponentProps<typeof Button>['variant'] | null
  size?: ComponentProps<typeof Button>['size'] | null
  value: string
  children?: ComponentProps<typeof Button>['children']
}

export const CodeBlockCopyButton = forwardRef<HTMLElement, CopyProps>(function CodeBlockCopyButton({ value, children, variant, size, onClick, 'aria-label': label, ...props }, ref) {
  const clipboard = useCodeClipboard(value, label)
  return <><Button ref={ref} type="button" variant={variant ?? 'ghost'} size={size ?? 'icon-xs'} {...clipboard.attributes} {...props} onClick={event => {
    onClick?.(event)
    if (!event.defaultPrevented) void clipboard.copy()
  }}>{children ?? clipboard.icon}</Button>{clipboard.announcement}</>
})

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(props, ref) {
  return <CodeBlockSurface {...props} ref={ref} copyControl={CodeBlockCopyButton} />
})
