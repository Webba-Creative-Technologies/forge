import type { ForgeProviderProps, ForgeTheme, ShadowElevation, ThemeMode } from './ForgeProvider'

export interface ForgeThemePreset {
  version: 1
  mode: ThemeMode
  fontFamily: string
  shadows: NonNullable<ForgeProviderProps['shadows']>
  theme: Record<ThemeMode, Partial<ForgeTheme>>
}

export type ForgeThemePresetProps = Pick<ForgeProviderProps, 'mode' | 'theme' | 'fontFamily' | 'shadows'>

const themeKeys = [
  'brandPrimary', 'brandSecondary', 'brandOnPrimary', 'brandOnSecondary', 'brandText', 'focusRing', 'activeColor',
  'bgPrimary', 'bgSecondary', 'bgTertiary', 'bgDropdown', 'bgElevated', 'bgSubtle', 'bgHover', 'bgActive',
  'textPrimary', 'textSecondary', 'textMuted', 'borderColor', 'borderSubtle', 'success', 'warning', 'error', 'info',
  'radiusXs', 'radiusSm', 'radiusMd', 'radiusLg', 'radiusXl', 'radiusFull',
  'spacingNone', 'spacingXs', 'spacingSm', 'spacingMd', 'spacingLg', 'spacingXl', 'spacing2xl', 'spacing3xl', 'spacing4xl',
] as const satisfies readonly (keyof ForgeTheme)[]

const shadowKeys = [
  'card', 'dropdown', 'modal', 'toast', 'popover', 'button', 'buttonHover', 'fab',
] as const satisfies readonly (keyof ShadowElevation)[]

function record(input: unknown, name: string): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new TypeError(`Forge theme preset: ${name} must be an object.`)
  }
  return input as Record<string, unknown>
}

function assertKeys(value: Record<string, unknown>, allowed: readonly string[], name: string) {
  const invalid = Object.keys(value).find(key => !allowed.includes(key))
  if (invalid !== undefined) throw new TypeError(`Forge theme preset: unknown key ${name}.${invalid}.`)
}

function stringValues(input: unknown, allowed: readonly string[], name: string): Record<string, string> {
  const value = record(input, name)
  assertKeys(value, allowed, name)
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry !== 'string') throw new TypeError(`Forge theme preset: ${name}.${key} must be a string.`)
  }
  return { ...value } as Record<string, string>
}

/** Read version 1 Creator JSON or validate an already parsed value. */
export function parseForgeThemePreset(input: unknown): ForgeThemePreset {
  let decoded: unknown = input
  if (typeof input === 'string') {
    try {
      decoded = JSON.parse(input)
    } catch {
      throw new TypeError('Forge theme preset: invalid JSON.')
    }
  }
  const { version, mode, fontFamily, shadows, theme } = record(decoded, 'configuration')
  if (version !== 1) throw new TypeError('Forge theme preset: version must be 1.')
  if (mode !== 'light' && mode !== 'dark') throw new TypeError('Forge theme preset: mode must be light or dark.')
  if (typeof fontFamily !== 'string') throw new TypeError('Forge theme preset: fontFamily must be a string.')
  const palettes = record(theme, 'theme')
  assertKeys(palettes, ['light', 'dark'], 'theme')
  return {
    version,
    mode,
    fontFamily,
    shadows: typeof shadows === 'boolean' ? shadows : stringValues(shadows, shadowKeys, 'shadows'),
    theme: {
      light: stringValues(palettes.light, themeKeys, 'theme.light'),
      dark: stringValues(palettes.dark, themeKeys, 'theme.dark'),
    },
  }
}

export function getForgeThemeProps(preset: ForgeThemePreset, mode = preset.mode): ForgeThemePresetProps {
  return { mode, theme: preset.theme[mode], fontFamily: preset.fontFamily, shadows: preset.shadows }
}

export function serializeForgeThemePreset(preset: ForgeThemePreset, format: 'json' | 'jsx' = 'json') {
  const settings = JSON.stringify(preset, null, 2)
  if (format === 'json') return settings
  return `'use client'

import type { ReactNode } from 'react'
import { ForgeProvider, getForgeThemeProps, type ForgeThemePreset } from 'wss3-forge'

const config = ${settings} satisfies ForgeThemePreset

export function AppTheme({ children }: { children: ReactNode }) {
  return <ForgeProvider {...getForgeThemeProps(config)}>{children}</ForgeProvider>
}`
}
