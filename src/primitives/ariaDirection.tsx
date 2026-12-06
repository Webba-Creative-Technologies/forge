import { createContext, useContext, useMemo, type ComponentProps } from 'react'
import { I18nProvider, useLocale as useAriaLocale } from 'react-aria-components'
import { DirectionProvider as ForgeDirectionProvider, type TextDirection } from '../components/Direction'
export { I18nProvider }

export interface DirectionProviderProps extends ComponentProps<typeof I18nProvider> {
  direction?: TextDirection
}

type Locale = ReturnType<typeof useAriaLocale>
const LocaleOverride = createContext<Locale | undefined>(undefined)

export function useLocale(): Locale {
  const aria = useAriaLocale()
  const override = useContext(LocaleOverride)
  // A nested native I18nProvider with a different locale establishes its own direction.
  return override?.locale === aria.locale ? override : aria
}

function ForgeLocale({ direction, children }: Pick<DirectionProviderProps, 'direction' | 'children'>) {
  const aria = useAriaLocale()
  const resolved = direction ?? aria.direction
  const value = useMemo(() => ({ locale: aria.locale, direction: resolved }), [aria.locale, resolved])
  return <LocaleOverride.Provider value={value}><ForgeDirectionProvider direction={resolved}>
    {children}
  </ForgeDirectionProvider></LocaleOverride.Provider>
}

export function DirectionProvider({ direction, locale, children, ...props }: DirectionProviderProps) {
  const parent = useLocale()
  return <I18nProvider {...props} locale={locale ?? parent.locale}>
    <ForgeLocale direction={direction ?? (locale === undefined ? parent.direction : undefined)}>{children}</ForgeLocale>
  </I18nProvider>
}

export function useDirection() {
  return useLocale().direction
}
