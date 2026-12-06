import type { ForgeTheme, ThemeMode } from './ForgeProvider'

type RGB = [number, number, number]
type Paint = { rgb: RGB; alpha: number }

const black: RGB = [0, 0, 0]
const white: RGB = [1, 1, 1]
const minText = 4.57
const minIndicator = 3.07
const clamp = (value: number) => Math.max(0, Math.min(1, value))

function ratio(value: string, scale = 1) {
  return clamp(Number.parseFloat(value) / (value.endsWith('%') ? 100 : scale))
}

function parseColor(value?: string): Paint | undefined {
  const source = value?.trim().toLowerCase() ?? ''
  if (source === 'white' || source === 'black' || source === 'transparent') {
    return { rgb: source === 'white' ? white : black, alpha: source === 'transparent' ? 0 : 1 }
  }
  const hex = source.match(/^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/)?.[1]
  if (hex) {
    const digits = hex.length < 5 ? [...hex].map(digit => digit.repeat(2)).join('') : hex
    const [r, g, b, alpha = 1] = digits.match(/../g)!.map(channel => Number.parseInt(channel, 16) / 255)
    return { rgb: [r, g, b], alpha }
  }
  const colorMix = source.match(/^color-mix\(in srgb,\s*((?:[^(),]|\([^()]*\))+),\s*((?:[^(),]|\([^()]*\))+)\)$/)
  if (colorMix) {
    const stop = (value: string) => {
      const weight = value.match(/\s+(\d+(?:\.\d+)?%)\s*$/)
      return { paint: parseColor(value.slice(0, weight?.index)), weight: weight ? ratio(weight[1]) : undefined }
    }
    const first = stop(colorMix[1])
    const second = stop(colorMix[2])
    if (!first.paint || !second.paint) return
    const firstWeight = first.weight ?? (second.weight === undefined ? 0.5 : 1 - second.weight)
    const secondWeight = second.weight ?? 1 - firstWeight
    const firstAlpha = first.paint.alpha * firstWeight
    const secondAlpha = second.paint.alpha * secondWeight
    const alpha = firstAlpha + secondAlpha
    return {
      rgb: alpha ? mix(first.paint.rgb, second.paint.rgb, secondAlpha / alpha) : black,
      alpha: alpha / Math.max(1, firstWeight + secondWeight)
    }
  }
  const functional = source.match(/^(rgb|hsl)a?\(([^()]+)\)$/)
  if (!functional) return
  const [x, y, z, opacity = '1', extra] = functional[2].trim().split(/[,/\s]+/)
  if (!z || extra || ![x, y, z, opacity].every(channel => Number.isFinite(Number.parseFloat(channel)))) return
  const alpha = ratio(opacity)
  if (functional[1] === 'rgb') return { rgb: [ratio(x, 255), ratio(y, 255), ratio(z, 255)], alpha }

  const unit = x.endsWith('turn') ? 360 : x.endsWith('grad') ? 0.9 : x.endsWith('rad') ? 180 / Math.PI : 1
  const hue = ((Number.parseFloat(x) * unit % 360) + 360) % 360 / 30
  const saturation = ratio(y)
  const lightness = ratio(z)
  const chroma = saturation * Math.min(lightness, 1 - lightness)
  function channel(offset: number) {
    const k = (offset + hue) % 12
    return lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return { rgb: [channel(0), channel(8), channel(4)], alpha }
}

function mix(from: RGB, to: RGB, weight: number): RGB {
  const blend = (index: number) => from[index] + (to[index] - from[index]) * weight
  return [blend(0), blend(1), blend(2)]
}

function composite(paint: Paint | undefined, background: RGB) {
  return paint ? mix(background, paint.rgb, paint.alpha) : background
}

function luminance([r, g, b]: RGB) {
  const linear = (value: number) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrast(a: number, b: number) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function weakestContrast(foreground: RGB, backgrounds: number[]) {
  const value = luminance(foreground)
  return Math.min(...backgrounds.map(background => contrast(value, background)))
}

function colorString([r, g, b]: RGB) {
  return `rgb(${r * 100}% ${g * 100}% ${b * 100}%)`
}

// Choose a visible surface change that keeps the label readable, including
// on neutral presets where the resting fill itself can be black or white.
function buttonShade(fill: RGB, foreground: RGB) {
  const rest = luminance(fill)
  const text = luminance(foreground)
  function score(endpoint: RGB) {
    const active = luminance(mix(fill, endpoint, .32))
    return contrast(active, text) >= minText ? contrast(rest, active) : 0
  }
  return score(white) > score(black) ? 'white' : 'black'
}

function accessibleShade(color: RGB, backgrounds: RGB[], minimum: number) {
  const measurements = backgrounds.map(luminance)
  if (weakestContrast(color, measurements) >= minimum) return color
  const endpoint = weakestContrast(black, measurements) >= weakestContrast(white, measurements) ? black : white
  if (weakestContrast(endpoint, measurements) < minimum) return endpoint

  let start = 0
  let end = 1
  for (let step = 0; step < 14; step++) {
    const weight = (start + end) / 2
    if (weakestContrast(mix(color, endpoint, weight), measurements) >= minimum) end = weight
    else start = weight
  }
  return mix(color, endpoint, end)
}

function fillForeground(fill: Paint | undefined, surfaces: RGB[], fallback: string) {
  if (!fill) return fallback
  const backgrounds = surfaces.map(surface => luminance(composite(fill, surface)))
  return weakestContrast(black, backgrounds) >= weakestContrast(white, backgrounds) ? '#000' : '#fff'
}

function isViolet([red, green, blue]: RGB) {
  const chroma = blue - Math.min(red, green)
  if (blue < Math.max(red, green) || chroma < 0.12) return false
  const hue = 240 + 60 * (red - green) / chroma
  return hue >= 235 && hue <= 300
}

export function getWhiteVioletFill(color: string) {
  const paint = parseColor(color)
  return paint?.alpha === 1 && isViolet(paint.rgb) ? colorString(accessibleShade(paint.rgb, [white], minText)) : undefined
}

export function getSolidColorForeground(color: string, fallback: string) {
  const paint = parseColor(color)
  return paint?.alpha === 1 ? fillForeground(paint, [black], fallback) : fallback
}

export const hoverTintPercent = 7
export const activeTintPercent = 12

export function themeContrastTokens(theme: ForgeTheme, mode: ThemeMode) {
  const base = composite(parseColor(theme.bgPrimary), mode === 'dark' ? black : white)
  const surfaces = [base, ...[theme.bgSecondary, theme.bgTertiary, theme.bgDropdown, theme.bgElevated]
    .map(surface => composite(parseColor(surface), base))]
  const primary = parseColor(theme.brandPrimary)
  const secondary = parseColor(theme.brandSecondary)
  const ink = parseColor(theme.textPrimary)
  const hover = parseColor(theme.bgHover) ?? (ink && { rgb: ink.rgb, alpha: ink.alpha * hoverTintPercent / 100 })
  const active = parseColor(theme.bgActive) ?? (ink && { rgb: ink.rgb, alpha: ink.alpha * activeTintPercent / 100 })
  const subtle = parseColor(theme.bgSubtle)
  const badgeTint = primary && { rgb: primary.rgb, alpha: primary.alpha * 0.15 }
  const contentSurfaces = [...surfaces, ...surfaces.flatMap(surface => [
    composite(hover, surface), composite(active, surface), composite(subtle, surface), composite(badgeTint, surface)
  ])]
  const themeText = mode === 'dark' ? '#fff' : '#000'
  const onFillFallback = mode === 'dark' ? '#000' : '#fff'
  const mainPaint = primary && composite(primary, base)
  const secondPaint = secondary && composite(secondary, base)
  const brandText = theme.brandText ?? (mainPaint ? colorString(accessibleShade(mainPaint, contentSurfaces, minText)) : themeText)
  const whiteOnViolet = mainPaint !== undefined && isViolet(mainPaint) && theme.brandOnPrimary === undefined
  const onPrimary = theme.brandOnPrimary ?? (whiteOnViolet ? '#fff' : fillForeground(primary, surfaces, onFillFallback))
  const requestedForeground = parseColor(onPrimary)
  const whiteOnPrimary = whiteOnViolet || (requestedForeground?.alpha === 1 && requestedForeground.rgb.every(channel => channel >= .98))
  const primaryButtonColor = whiteOnPrimary && mainPaint ? accessibleShade(mainPaint, [white], minText) : mainPaint
  const brandFill = whiteOnPrimary && primaryButtonColor ? colorString(primaryButtonColor) : 'var(--brand-primary)'
  const dangerPaint = parseColor(theme.error)
  const dangerButtonColor = dangerPaint && dangerPaint.alpha > 0
    ? accessibleShade(dangerPaint.rgb, [white], minText) : parseColor('#b91c1c')!.rgb
  const onSecondary = theme.brandOnSecondary ?? fillForeground(secondary, surfaces, onFillFallback)
  const chartPaint = mainPaint && accessibleShade(mainPaint, contentSurfaces, minIndicator)
  const chartPrimary = chartPaint ? colorString(whiteOnPrimary ? accessibleShade(chartPaint, [white], minText) : chartPaint) : brandText
  const gradientForeground = parseColor(onPrimary)?.rgb ?? black
  const gradientStart = mainPaint && accessibleShade(mainPaint, [gradientForeground], minText)
  const gradientEnd = secondPaint && accessibleShade(secondPaint, [gradientForeground], minText)

  function statusTokens(name: 'success' | 'warning' | 'error' | 'info') {
    const color = parseColor(theme[name])
    const backgrounds = color ? [...contentSurfaces, ...surfaces.map(surface => mix(surface, color.rgb, color.alpha * 0.2))] : contentSurfaces
    return {
      [`--${name}-text`]: color ? colorString(accessibleShade(composite(color, base), backgrounds, minText)) : themeText,
      [`--${name}-on-fill`]: fillForeground(color, surfaces, onFillFallback)
    }
  }

  return {
    '--brand-text': brandText,
    '--brand-fill': brandFill,
    '--switch-active-fill': mainPaint ? colorString(accessibleShade(mainPaint, [white], minIndicator)) : 'var(--brand-primary)',
    '--danger-button-fill': colorString(dangerButtonColor),
    '--button-primary-shade': buttonShade(primaryButtonColor ?? base, gradientForeground),
    '--button-danger-shade': buttonShade(dangerButtonColor, white),
    '--button-gradient-start-shade': buttonShade(gradientStart ?? base, gradientForeground),
    '--button-gradient-end-shade': buttonShade(gradientEnd ?? base, gradientForeground),
    '--brand-on-primary': onPrimary,
    '--brand-on-secondary': onSecondary,
    '--brand-gradient-from': gradientStart ? colorString(gradientStart) : theme.brandPrimary,
    '--brand-gradient-to': gradientEnd ? colorString(gradientEnd) : theme.brandSecondary,
    '--brand-gradient-text-to': secondPaint ? colorString(accessibleShade(secondPaint, contentSurfaces, minText)) : brandText,
    '--chart-primary': chartPrimary,
    '--chart-on-primary': whiteOnPrimary ? '#fff' : getSolidColorForeground(chartPrimary, onPrimary),
    '--focus-ring': theme.focusRing ?? (mainPaint ? colorString(accessibleShade(mainPaint, contentSurfaces, minIndicator)) : themeText),
    '--border-control': colorString(accessibleShade(composite(parseColor(theme.borderColor), base), surfaces, minIndicator)),
    ...statusTokens('success'),
    ...statusTokens('warning'),
    ...statusTokens('error'),
    ...statusTokens('info')
  }
}
