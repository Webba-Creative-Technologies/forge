import { forwardRef, type CSSProperties } from 'react'
import { CheckmarkCircle16Regular, Dismiss16Regular, DismissCircle16Regular, Info16Regular, Warning16Regular } from '@fluentui/react-icons'
import { Toaster as SonnerToaster, type ToasterProps } from 'sonner'
import { useForge } from './ForgeProvider'
import { SpinnerIcon } from './SpinnerIcon'
import '../styles/sonner.css'

const themeTokens = {
  '--normal-bg': 'var(--bg-secondary)',
  '--normal-text': 'var(--text-primary)',
  '--normal-border': 'var(--border-color)',
} as CSSProperties

export const Toaster = forwardRef<HTMLElement, ToasterProps>(function Toaster({ theme, icons, style, className, ...props }, ref) {
  const { mode } = useForge()
  const resolvedTheme = theme ?? mode
  const toasterStyle = {
    fontFamily: 'inherit',
    '--border-radius': 'var(--radius-md)',
    ...(resolvedTheme === mode ? themeTokens : {}),
    ...style,
  } as CSSProperties

  return (
    <SonnerToaster
      {...props}
      ref={ref}
      className={['forge-sonner-toaster', className].filter(Boolean).join(' ')}
      theme={resolvedTheme}
      style={toasterStyle}
      icons={{
        success: <CheckmarkCircle16Regular />,
        info: <Info16Regular />,
        warning: <Warning16Regular />,
        error: <DismissCircle16Regular />,
        loading: <SpinnerIcon aria-hidden="true" />,
        close: <Dismiss16Regular />,
        ...icons,
      }}
    />
  )
})
