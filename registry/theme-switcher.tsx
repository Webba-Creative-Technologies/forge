'use client'

import { Desktop16Regular, WeatherMoon16Regular, WeatherSunny16Regular } from '@fluentui/react-icons'
import { Pills } from 'wss3-forge'

export type ThemePreference = 'light' | 'dark' | 'system'

export interface ThemeSwitcherProps {
  value: ThemePreference
  onChange: (value: ThemePreference) => void
  allowSystem?: boolean
}

export function ThemeSwitcher({ value, onChange, allowSystem = true }: ThemeSwitcherProps) {
  return <Pills mode="track" aria-label="Appearance" size="sm" value={value} onValueChange={next => {
    if (next === 'light' || next === 'dark' || next === 'system') onChange(next)
  }} options={[
    { id: 'light', label: 'Light', icon: <WeatherSunny16Regular /> },
    { id: 'dark', label: 'Dark', icon: <WeatherMoon16Regular /> },
    ...(allowSystem ? [{ id: 'system', label: 'System', icon: <Desktop16Regular /> }] : []),
  ]} />
}
