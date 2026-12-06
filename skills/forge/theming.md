# Theming

`ForgeProvider` injects the CSS variables Forge components rely on. Wrap the app at the root and reuse that provider for ordinary screens. Add a scoped provider for an intentional theme boundary, such as a theme preview.

## Portable theme presets

Save the Theme Creator JSON export as `forge-theme.json`. `ForgeThemePreset` version 1 keeps the dark and light token overrides, initial mode, font stack and shadows together.

```tsx
import { ForgeProvider, getForgeThemeProps, parseForgeThemePreset } from 'wss3-forge'
import savedTheme from './forge-theme.json'

const preset = parseForgeThemePreset(savedTheme)
const providerProps = getForgeThemeProps(preset)

// Apply providerProps to the app's existing provider.
<ForgeProvider {...providerProps}><App /></ForgeProvider>
```

`parseForgeThemePreset` accepts JSON text or a decoded value and throws for malformed input or an unsupported version. Handle its error when importing external settings. Pass a mode to `getForgeThemeProps(preset, mode)` to override the starting palette. Use `serializeForgeThemePreset(preset, 'json')` to save both palettes or pass `'jsx'` for a provider wrapper.

<a id="brand-customization-in-30-seconds"></a>
## Brand customization in 30 seconds

Pass a `theme` override to `ForgeProvider`. Hover, active, and focus tints derive from `brandPrimary`. Brand fills and brand text use separate foreground tokens. Radius and font flow through the provider.

```tsx
<ForgeProvider
  mode="light"
  theme={{ brandPrimary: '#5B5BD6', radiusMd: '10px' }}
  fontFamily="'Inter', system-ui, sans-serif"
>
  <App />
</ForgeProvider>
```

## `ForgeProvider` props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | required | App content |
| `theme` | `Partial<ForgeTheme>` | `{}` | Flat overrides on top of the default dark/light palette |
| `mode` | `'dark' \| 'light'` | `'dark'` | Which base palette to use before applying `theme` |
| `shadows` | `boolean \| Partial<ShadowElevation>` | `true` | `true` uses built-in shadows, `false` disables all, object overrides specific elevations |
| `motionScale` | `'subtle' \| 'normal' \| 'dramatic'` | `'normal'` | Global motion intensity (0.5x, 1x, 1.8x) |
| `reducedMotion` | `'auto' \| 'always' \| 'never'` | `'auto'` | How to respond to `prefers-reduced-motion` |
| `fontFamily` | `string` | inherit | CSS font-family value. Injected as `--font-family` and applied on the wrapper |

`ShadowElevation` keys: `card | dropdown | modal | toast | popover | button | buttonHover | fab`.

## `ForgeTheme` (flat shape)

```ts
interface ForgeTheme {
  // Brand
  brandPrimary: string
  brandSecondary: string
  brandOnPrimary?: string
  brandOnSecondary?: string
  brandText?: string
  focusRing?: string
  activeColor: string    // empty string → uses textPrimary
  // Backgrounds (low to high elevation)
  bgPrimary: string
  bgSecondary: string
  bgTertiary: string
  bgDropdown: string
  bgElevated: string
  bgSubtle: string
  bgHover: string        // empty → uses a 7% tint of textPrimary
  bgActive: string       // empty → uses a 12% tint of textPrimary
  // Text
  textPrimary: string
  textSecondary: string
  textMuted: string
  // Border
  borderColor: string
  borderSubtle: string
  // Semantic
  success: string
  warning: string
  error: string
  info: string
  // Radius (optional, overrides the hardcoded defaults)
  radiusXs?: string
  radiusSm?: string
  radiusMd?: string
  radiusLg?: string
  radiusXl?: string
  radiusFull?: string
  // Spacing (optional, overrides SPACING_SEMANTIC defaults)
  spacingNone?: string
  spacingXs?: string
  spacingSm?: string
  spacingMd?: string
  spacingLg?: string
  spacingXl?: string
  spacing2xl?: string
  spacing3xl?: string
  spacing4xl?: string
}
```

There is no nested `dark:{}` / `light:{}` shape. Pass one flat object. `mode` picks the base palette, `theme` overrides on top.

Forge derives foregrounds and focus colors for sRGB hex, RGB and HSL values. For a brand color supplied through a CSS variable, named color or another CSS function, provide explicit `brandOnPrimary`, `brandOnSecondary`, `brandText`, and `focusRing` when the fallback colors do not fit the palette. Check custom combinations on their actual surfaces. The raw brand colors remain available for fills and decoration.

## `darkTheme` defaults

```ts
brandPrimary:   '#8b5cf6'
brandSecondary: '#F97316'
activeColor:    ''   // uses textPrimary
bgPrimary:      '#0F0F0F'
bgSecondary:    '#181818'
bgTertiary:     '#222222'
bgDropdown:     '#2A2A2A'
bgElevated:     '#323232'
bgSubtle:       'rgba(255, 255, 255, 0.04)'
bgHover:        ''   // uses a 7% tint of textPrimary
bgActive:       ''   // uses a 12% tint of textPrimary
textPrimary:    '#FFFFFF'
textSecondary:  '#9CA3AF'
textMuted:      '#9599A5'
borderColor:    '#2E2E2E'
borderSubtle:   '#202020'
success:        '#10B981'
warning:        '#F59E0B'
error:          '#EF4444'
info:           '#60A5FA'
```

## `lightTheme` defaults

```ts
brandPrimary:   '#8b5cf6'
brandSecondary: '#FD9173'
activeColor:    ''
bgPrimary:      '#f8f8f8'
bgSecondary:    '#ffffff'
bgTertiary:     '#f1f1f1'
bgDropdown:     '#ffffff'
bgElevated:     '#ffffff'
bgSubtle:       'rgba(25, 25, 25, 0.04)'
bgHover:        ''
bgActive:       ''
textPrimary:    '#191919'
textSecondary:  '#444444'
textMuted:      '#5b5b5b'
borderColor:    '#d4d4d4'
borderSubtle:   '#e8e8e8'
success:        '#10b981'
warning:        '#f97316'
error:          '#ef4444'
info:           '#3b82f6'
```

## `useForge()` hook

Reads the current theme context.

```tsx
import { useForge } from 'wss3-forge'

const { theme, isDark, mode, shadows, motionScale, reducedMotion } = useForge()
```

| Field | Type | Description |
|---|---|---|
| `theme` | `ForgeTheme` | The resolved theme object (base merged with overrides) |
| `setTheme` | `(partial: Partial<ForgeTheme>) => void` | Placeholder, currently a no-op |
| `isDark` | `boolean` | `mode === 'dark'` |
| `mode` | `'dark' \| 'light'` | Active mode |
| `shadows` | `boolean` | Whether shadows are enabled (false if `shadows={false}` was passed) |
| `motionScale` | `'subtle' \| 'normal' \| 'dramatic'` | Motion scale |
| `reducedMotion` | `'auto' \| 'always' \| 'never'` | Reduced motion policy |

If called outside a `ForgeProvider`, returns the dark defaults.

## `createTheme` helper

Small helper to merge a base theme (`dark` or `light`) with overrides.

```tsx
import { createTheme, ForgeProvider } from 'wss3-forge'

const myTheme = createTheme('dark', {
  brandPrimary: '#3B82F6',
  brandSecondary: '#60A5FA',
  radiusMd: '10px'
})

<ForgeProvider theme={myTheme}>
  <App />
</ForgeProvider>
```

## `themes` export

`themes` is an object of preset themes keyed by name. Read via `themes.dark`, `themes.light`, `themes.default`.

```tsx
import { themes } from 'wss3-forge'
// themes.dark | themes.light | themes.default
```

## Toggling mode at runtime

`ForgeProvider` is not stateful by itself. Hold the mode in your own React state, pass it down:

```tsx
const [mode, setMode] = useState<'dark' | 'light'>('dark')

<ForgeProvider mode={mode}>
  <App onToggleTheme={() => setMode(m => m === 'dark' ? 'light' : 'dark')} />
</ForgeProvider>
```

## Full example

```tsx
import { ForgeProvider, NotificationProvider, NavigationProvider } from 'wss3-forge'
import { Toaster } from 'wss3-forge/sonner'
import 'wss3-forge/styles/animations.css'
import 'wss3-forge/styles/motion.css'

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <ForgeProvider
      mode="dark"
      fontFamily="'Inter', system-ui, sans-serif"
      theme={{
        brandPrimary: '#3B82F6',
        brandSecondary: '#60A5FA',
        radiusMd: '10px',
        radiusLg: '14px'
      }}
      motionScale="normal"
      reducedMotion="auto"
    >
      <NavigationProvider>
        <NotificationProvider position="top-right">
          <Toaster position="bottom-right" />
          {children}
        </NotificationProvider>
      </NavigationProvider>
    </ForgeProvider>
  )
}
```

Mount one `Toaster` for Sonner notifications. `NotificationProvider` and `NavigationProvider` remain separate providers; mount the ones your app uses.
