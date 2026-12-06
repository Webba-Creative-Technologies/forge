import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Checkmark16Regular, ChevronDown16Regular } from '@fluentui/react-icons'
import { InputControl } from './InputControl'
import { Select } from './Input'
import { Popover, PopoverContent, PopoverTrigger } from './Popover'
import '../styles/color-picker.css'

// PRESET COLORS (Webba palette)
export const PRESET_COLORS = [
  '#A35BFF', '#FD9173', '#10b981', '#3b82f6',
  '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899',
  '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  '#14b8a6', '#a855f7', '#f43f5e', '#0ea5e9'
]

export const PROJECT_COLORS = [
  { name: 'Violet', value: '#A35BFF' },
  { name: 'Coral', value: '#FD9173' },
  { name: 'Green', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Orange', value: '#f59e0b' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Lime', value: '#84cc16' }
]

type Hsva = { h: number; s: number; v: number; a: number; whiteSaturation?: number }
const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max))

function hslSaturation({ s, v, whiteSaturation }: Hsva) {
  const lightness = v * (1 - s / 2)
  if (lightness === 0) return s / (2 - s)
  if (lightness === 1) return whiteSaturation ?? 0
  return (v - lightness) / Math.min(lightness, 1 - lightness)
}

function normalizeHex(value: string, alpha = true) {
  const digits = value.trim().replace(/^#/, '').toLowerCase()
  if (!/^[\da-f]+$/.test(digits) || !(alpha ? [3, 4, 6, 8] : [3, 6]).includes(digits.length)) return null
  const full = digits.length < 5 ? Array.from(digits, char => char + char).join('') : digits
  return '#' + (full.length === 8 && full.endsWith('ff') ? full.slice(0, 6) : full)
}

function fromHex(hex: string, previous: Hsva): Hsva {
  const channel = (offset: number) => parseInt(hex.slice(offset, offset + 2), 16) / 255
  const r = channel(1), g = channel(3), b = channel(5)
  const max = Math.max(r, g, b), delta = max - Math.min(r, g, b)
  const sector = max === r ? (g - b) : max === g ? (b - r) : (r - g)
  const base = max === r ? 0 : max === g ? 2 : 4
  return { h: delta ? ((base + sector / delta) * 60 + 360) % 360 : previous.h,
    s: max ? delta / max : previous.s, v: max, a: hex.length === 9 ? channel(7) : 1,
    whiteSaturation: max === 1 && delta === 0 ? hslSaturation(previous) : undefined }
}

function toHex({ h, s, v, a }: Hsva) {
  const byte = (value: number) => Math.round(clamp(value, 1) * 255).toString(16).padStart(2, '0')
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return byte(v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))
  }
  const opacity = byte(a)
  return '#' + channel(5) + channel(3) + channel(1) + (opacity === 'ff' ? '' : opacity)
}

export interface ColorSwatchProps {
  color: string
  size?: number
  onClick?: () => void
  selected?: boolean
  disabled?: boolean
  tabIndex?: number
}

export function ColorSwatch({ color, size = 24, onClick, selected, disabled, tabIndex }: ColorSwatchProps) {
  const style = { '--swatch-size': size + 'px', '--swatch-color': color } as CSSProperties
  const chip = <span className="forge-color-chip">{selected && <Checkmark16Regular aria-hidden="true" />}</span>
  if (!onClick) return <span data-forge-part="color-swatch" role="img" aria-label={color} style={style}>{chip}</span>
  return <button data-forge-part="color-swatch" type="button" aria-label={color} title={color} aria-pressed={!!selected}
    style={style} onClick={onClick} disabled={disabled} tabIndex={tabIndex}>{chip}</button>
}

export interface ColorPaletteProps {
  value: string
  onChange: (color: string) => void
  colors?: string[]
  size?: number
  disabled?: boolean
  'aria-label'?: string
}

export function ColorPalette({ value, onChange, colors = PRESET_COLORS, size = 24, disabled, 'aria-label': label = 'Preset colors' }: ColorPaletteProps) {
  const selectedColor = normalizeHex(value) ?? value
  const selected = colors.findIndex(color => (normalizeHex(color) ?? color) === selectedColor)
  const [roving, setRoving] = useState<number | null>(null)
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    if (current < 0) return
    const columns = buttons.filter(button => button.offsetTop === buttons[0].offsetTop).length
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let next = current
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = buttons.length - 1; break
      case 'ArrowLeft': next += rtl ? 1 : -1; break
      case 'ArrowRight': next += rtl ? -1 : 1; break
      case 'ArrowUp': next -= columns; break
      case 'ArrowDown': next += columns; break
      default: return
    }
    event.preventDefault()
    next = clamp(next, buttons.length - 1)
    setRoving(next)
    buttons[next]?.focus()
  }
  if (!colors.length) return null
  const tabStop = roving === null ? Math.max(selected, 0) : Math.min(roving, colors.length - 1)
  return <div data-forge-part="color-palette" role="group" aria-label={label} onKeyDown={navigate}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setRoving(null) }}>
    {colors.map((color, index) => <ColorSwatch key={index + color} color={color} size={size} selected={index === selected}
      disabled={disabled} tabIndex={index === tabStop ? 0 : -1} onClick={() => onChange(color)} />)}
  </div>
}

export interface ColorPickerProps {
  value?: string
  defaultValue?: string
  onChange?: (color: string) => void
  colors?: string[]
  label?: string
  hint?: string
  error?: string
  showInput?: boolean
  /** Allow switching between hexadecimal and numeric RGB, HSL and HSV fields. Includes the input editor. */
  showFormatSelector?: boolean
  showArea?: boolean
  showAlpha?: boolean
  disabled?: boolean
  presentation?: 'popover' | 'inline'
  size?: 'sm' | 'md' | 'lg'
}

const initialChannels = { h: 0, s: 0, v: 0, a: 1 }

const formats = ['HEX', 'RGB', 'HSL', 'HSV'] as const
type ColorFormat = typeof formats[number]

function ChannelField({ name, value, color, max, disabled, onChange }: {
  name: string; value: number; color: string; max: number; disabled: boolean; onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<{ color: string; text: string } | null>(null)
  if (draft && draft.color !== color) setDraft(null)
  const text = draft?.color === color ? draft.text : String(value)
  return <label className="forge-color-field">{name}
    <InputControl type="number" dir="ltr" inputMode="numeric" min={0} max={max} step={1} value={text} disabled={disabled}
      onBlur={() => setDraft(null)} onKeyDown={event => {
        if (event.key === 'Enter' || event.key === 'Escape') {
          if (event.key === 'Enter') event.preventDefault()
          setDraft(null)
        }
      }} onChange={event => {
        const field = event.currentTarget
        if (field.value !== '' && field.validity.valid) {
          setDraft(null)
          onChange(field.valueAsNumber)
        } else setDraft({ color, text: field.value })
      }} />
  </label>
}

function ChannelFields({ format, channels, alpha, disabled, change }: {
  format: Exclude<ColorFormat, 'HEX'>; channels: Hsva; alpha: boolean; disabled: boolean; change: (next: Hsva) => void
}) {
  const { h, s, v } = channels
  const lightness = v * (1 - s / 2)
  const saturation = hslSaturation(channels)
  function changeHsl(nextS: number, nextL: number) {
    const brightness = nextL + nextS * Math.min(nextL, 1 - nextL)
    change({ ...channels, s: brightness ? 2 * (1 - nextL / brightness) : 2 * nextS / (1 + nextS),
      v: brightness, whiteSaturation: nextL === 1 ? nextS : undefined })
  }
  const hex = toHex(channels)
  function field(name: string, value: number, max: number, onChange: (n: number) => void) {
    return <ChannelField key={name} name={name} value={Math.round(value)} color={hex} max={max} disabled={disabled} onChange={onChange} />
  }
  return <div className="forge-color-channels">
    {format === 'RGB' ? ['Red', 'Green', 'Blue'].map((name, index) => {
      const start = 1 + index * 2
      return field(name, parseInt(hex.slice(start, start + 2), 16), 255, n => {
        const rgb = hex.slice(0, start) + n.toString(16).padStart(2, '0') + hex.slice(start + 2)
        change({ ...fromHex(rgb, channels), a: channels.a })
      })
    }) : <>
      {field('Hue', h, 360, n => change({ ...channels, h: n }))}
      {format === 'HSV' ? <>
        {field('Saturation', s * 100, 100, n => change({ ...channels, s: n / 100 }))}
        {field('Brightness', v * 100, 100, n => change({ ...channels, v: n / 100 }))}
      </> : <>
        {field('Saturation', saturation * 100, 100, n => changeHsl(n / 100, lightness))}
        {field('Lightness', lightness * 100, 100, n => changeHsl(saturation, n / 100))}
      </>}
    </>}
    {alpha && field('Alpha', channels.a * 100, 100, n => change({ ...channels, a: n / 100 }))}
  </div>
}

function ColorArea({ channels, disabled, change }: { channels: Hsva; disabled: boolean; change: (next: Hsva) => void }) {
  const instructions = useId()
  function pick(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!disabled && rect.width && rect.height) change({ ...channels, s: clamp((event.clientX - rect.left) / rect.width, 1),
      v: 1 - clamp((event.clientY - rect.top) / rect.height, 1) })
  }
  return <div data-forge-part="color-area" role="slider" aria-label="Saturation and brightness" aria-describedby={instructions} aria-disabled={disabled || undefined}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(channels.s * 100)}
    aria-valuetext={Math.round(channels.s * 100) + '% saturation, ' + Math.round(channels.v * 100) + '% brightness'}
    tabIndex={disabled ? -1 : 0} style={{ backgroundColor: 'hsl(' + channels.h + ' 100% 50%)' }}
    onPointerDown={event => {
      if (disabled || event.button !== 0 || !event.isPrimary) return
      event.currentTarget.focus({ preventScroll: true })
      event.currentTarget.setPointerCapture(event.pointerId)
      pick(event)
    }}
    onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event) }}
    onKeyDown={event => {
      if (disabled) return
      const step = event.shiftKey ? .1 : .01
      let { s, v } = channels
      switch (event.key) {
        case 'ArrowLeft': s -= step; break
        case 'ArrowRight': s += step; break
        case 'ArrowDown': v -= step; break
        case 'ArrowUp': v += step; break
        case 'Home': s = 0; break
        case 'End': s = 1; break
        default: return
      }
      event.preventDefault()
      change({ ...channels, s: clamp(s, 1), v: clamp(v, 1) })
    }}>
    <span id={instructions} hidden>Use Left and Right for saturation, Up and Down for brightness. Hold Shift for larger steps.</span>
    <span aria-hidden="true" className="forge-color-thumb" style={{ left: channels.s * 100 + '%', top: (1 - channels.v) * 100 + '%', backgroundColor: toHex({ ...channels, a: 1 }) }} />
  </div>
}

export function ColorPicker({ value, defaultValue = '#8b5cf6', onChange, colors = PRESET_COLORS, label, hint, error,
  showInput = false, showFormatSelector = false, showArea = false, showAlpha = false, disabled = false, presentation = 'popover', size = 'md' }: ColorPickerProps) {
  const [selectedFormat, setFormat] = useState<ColorFormat>('HEX')
  const format = showFormatSelector ? selectedFormat : 'HEX'
  const showFields = showInput || showFormatSelector
  const [internal, setInternal] = useState(defaultValue)
  const color = value ?? internal
  const hex = normalizeHex(color)
  const [memory, setMemory] = useState(() => ({ value: hex, channels: fromHex(hex ?? '#000000', initialChannels) }))
  const channels = hex === memory.value ? memory.channels : fromHex(hex ?? '#000000', memory.channels)
  // A gray has no encoded hue, and black has no encoded saturation. Retain the last
  // observed channels across controlled updates as well as picker gestures.
  if (hex !== memory.value) setMemory({ value: hex, channels })
  const [draft, setDraft] = useState<{ value: string; text: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [portal, setPortal] = useState<HTMLElement | null>(null)
  if (disabled && open) setOpen(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const name = label || 'Choose color'
  const note = error || hint
  const sizePx = { sm: 20, md: 24, lg: 32 }[size]

  function select(next: string) {
    if (disabled) return
    if (value === undefined) setInternal(next)
    if (next !== color) onChange?.(next)
  }
  function change(next: Hsva) {
    const result = toHex(next)
    setMemory({ value: result, channels: next })
    setDraft(null)
    select(result)
  }
  function commitHex(text: string) {
    let result = normalizeHex(text, showAlpha)
    if (!result) return null
    if (showAlpha && [3, 6].includes(text.trim().replace(/^#/, '').length) && hex?.length === 9) result += hex.slice(7)
    select(result)
    return result
  }
  function setExpanded(next: boolean) {
    if (next) setPortal(trigger.current?.closest<HTMLElement>('[data-forge-reduce-motion]') ?? null)
    setOpen(next && !disabled)
    if (!next) setDraft(null)
  }

  const presetsOnly = !showArea && !showFields && !showAlpha
  const editor = <div className="forge-color-editor" data-forge-part="color-editor" data-presets-only={presetsOnly || undefined}
    style={presetsOnly ? { '--preset-target-size': Math.max(sizePx, 24) + 'px' } as CSSProperties : undefined}
    aria-disabled={disabled || undefined}>
    {showArea && <>
      <ColorArea channels={channels} disabled={disabled} change={change} />
      <label className="forge-color-range">Hue
        <input type="range" dir="ltr" min={0} max={360} step={1} value={Math.round(channels.h)} aria-valuetext={Math.round(channels.h) + ' degrees'} disabled={disabled}
          style={{ '--swatch-color': 'hsl(' + channels.h + ' 100% 50%)' } as CSSProperties}
          onChange={event => change({ ...channels, h: Number(event.target.value) })} />
      </label>
    </>}
    {showAlpha && <label className="forge-color-range">Opacity
      <input type="range" data-channel="opacity" dir="ltr" min={0} max={100} step={1} value={Math.round(channels.a * 100)} aria-valuetext={Math.round(channels.a * 100) + '%'}
        disabled={disabled} style={{ '--swatch-color': toHex({ ...channels, a: 1 }) } as CSSProperties}
        onChange={event => change({ ...channels, a: Number(event.target.value) / 100 })} />
    </label>}
    {showFormatSelector && <div className="forge-color-field-row">
      <ColorSwatch color={color} size={28} />
      <Select options={[...formats]} aria-label="Color format" size="sm" style={{ flex: 1, minWidth: 0 }}
        value={format} disabled={disabled} onValueChange={next => {
        setFormat(next as ColorFormat)
        setDraft(null)
      }} />
    </div>}
    {showFields && format === 'HEX' && <div className="forge-color-field">
      <label htmlFor={id + '-hex'}>Hex</label>
      <div className="forge-color-field-row">
        {!showFormatSelector && <ColorSwatch color={color} size={28} />}
        <InputControl id={id + '-hex'} type="text" spellCheck={false} autoComplete="off" disabled={disabled} dir="ltr"
        value={draft?.value === color ? draft.text : color} placeholder="#8b5cf6"
        onChange={event => {
          const text = event.target.value
          const length = text.trim().replace(/^#/, '').length
          const result = length === 6 || (length === 8 && showAlpha) ? commitHex(text) : null
          setDraft({ value: result ?? color, text })
        }} onBlur={event => { if (draft?.value === color) commitHex(event.currentTarget.value); setDraft(null) }}
        onKeyDown={event => {
          if (event.key === 'Enter') { event.preventDefault(); commitHex(event.currentTarget.value); setDraft(null) }
          if (event.key === 'Escape') setDraft(null)
        }} />
      </div>
    </div>}
    {format !== 'HEX' && <ChannelFields key={format} format={format} channels={channels} alpha={showAlpha} disabled={disabled} change={change} />}
    {colors.length > 0 && <ColorPalette value={color} colors={colors} size={sizePx} disabled={disabled} onChange={next => {
      setDraft(null)
      select(next)
      if (presentation === 'popover') { setExpanded(false); trigger.current?.focus({ preventScroll: true }) }
    }} />}
    {showInput && !showArea && <label className="forge-color-native">Custom color
      <input type="color" disabled={disabled} value={hex?.slice(0, 7) ?? '#000000'} onChange={event => commitHex(event.target.value)} />
    </label>}
  </div>
  return <div data-forge-part="color-picker" data-presentation={presentation}>
    {label && (presentation === 'popover' ? <label htmlFor={id}>{label}</label> : <span>{label}</span>)}
    {presentation === 'inline' ? <div role="group" aria-label={name} aria-describedby={note ? id + '-note' : undefined}>{editor}</div> :
      <Popover open={open && !disabled} onOpenChange={setExpanded} ariaLabel={name} closeOnScroll={false}>
        <PopoverTrigger><button type="button" ref={trigger} id={id} disabled={disabled} className="forge-color-trigger"
          aria-label={name} aria-invalid={error ? true : undefined} aria-describedby={note ? id + '-note' : undefined}>
          <span className="forge-color-chip" aria-hidden="true" style={{ '--swatch-size': sizePx + 'px', '--swatch-color': color } as CSSProperties} />
          {showFields && <span dir="ltr">{color}</span>}<ChevronDown16Regular aria-hidden="true" />
        </button></PopoverTrigger>
        <PopoverContent align="start" followAnchorOnScroll container={portal} width="auto" style={{ padding: '.75rem', maxHeight: 'min(28rem, 75dvh, var(--forge-popover-available-height, 75dvh))', overflow: 'auto' }}>{editor}</PopoverContent>
      </Popover>}
    {note && <span id={id + '-note'} role={error ? 'alert' : undefined}>{note}</span>}
  </div>
}
