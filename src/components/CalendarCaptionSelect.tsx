import { useState, type CSSProperties } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/radixSelect'
import '../styles/calendar-caption.css'

interface CaptionSelectProps {
  label?: string
  value: number
  options: { value: number; label: string; disabled?: boolean }[]
  onChange: (value: number) => void
  disabled?: boolean
  dir?: 'rtl' | 'ltr'
  className?: string
  style?: CSSProperties
}

export function CalendarCaptionSelect({ label, value, options, onChange, disabled, dir, className, style }: CaptionSelectProps) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  // A calendar inside a nonmodal popover must keep option clicks inside its panel.
  const portal = trigger?.closest<HTMLElement>('[role="dialog"]') ?? trigger?.parentElement
  const direction = dir ?? (trigger?.matches(':dir(rtl)') ? 'rtl' : 'ltr')
  return <Select value={String(value)} onValueChange={next => onChange(Number(next))} disabled={disabled} dir={direction}>
    <SelectTrigger ref={setTrigger} data-calendar-caption="" className={className} style={style} aria-label={label} size="sm" variant="ghost">
      <SelectValue />
    </SelectTrigger>
    <SelectContent container={portal} position="popper" align="start" data-calendar-options="" collisionPadding={8}>
      {options.map(option => <SelectItem key={option.value} value={String(option.value)} disabled={option.disabled}>{option.label}</SelectItem>)}
    </SelectContent>
  </Select>
}
