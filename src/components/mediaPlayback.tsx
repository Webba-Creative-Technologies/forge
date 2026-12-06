import { useRef, useState, type ReactNode } from 'react'
import { Text } from './Typography'
import { Accordion, AccordionItem } from './Accordion'
import { Button } from './Button'

export interface PlaybackProps {
  src: string
  preload?: 'none' | 'metadata' | 'auto'
  onPlay?: () => void
  onPause?: () => void
  onEnded?: () => void
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onError?: (error: MediaError) => void
  transcript?: ReactNode
}

export function formatMediaTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds % 3600 / 60)
  const remainder = String(Math.floor(seconds % 60)).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}` : `${minutes}:${remainder}`
}

export function useMediaPlayback<T extends HTMLMediaElement>(props: PlaybackProps, initiallyMuted = false) {
  const ref = useRef<T>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(initiallyMuted)
  const [volume, setVolume] = useState(1)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffering, setBuffering] = useState(false)
  const [error, setError] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const hasSource = Boolean(props.src.trim())

  function syncDuration() {
    if (ref.current) setDuration(Number.isFinite(ref.current.duration) ? ref.current.duration : 0)
  }

  const events = {
    onLoadStart: () => { setError(false); setBuffering(true) },
    onLoadedMetadata: () => { syncDuration(); setBuffering(false) },
    onDurationChange: syncDuration,
    onWaiting: () => setBuffering(true),
    onCanPlay: () => setBuffering(false),
    onPlaying: () => { setBuffering(false); setBlocked(false) },
    onPlay: () => { setPlaying(true); props.onPlay?.() },
    onPause: () => { setPlaying(false); setBuffering(false); props.onPause?.() },
    onEnded: () => { setPlaying(false); setBuffering(false); props.onEnded?.() },
    onTimeUpdate: () => {
      if (!ref.current) return
      setPosition(ref.current.currentTime)
      props.onTimeUpdate?.(ref.current.currentTime, ref.current.duration)
    },
    onVolumeChange: () => {
      if (!ref.current) return
      setMuted(ref.current.muted)
      setVolume(ref.current.volume)
    },
    onError: () => {
      setError(true)
      setPlaying(false)
      setBuffering(false)
      if (ref.current?.error) props.onError?.(ref.current.error)
    }
  }

  async function toggle() {
    const media = ref.current
    if (!media || !hasSource || error) return
    if (!media.paused) {
      media.pause()
      return
    }
    setBlocked(false)
    try {
      await media.play()
    } catch (reason) {
      if (ref.current === media && !media.error && !(reason instanceof DOMException && reason.name === 'AbortError')) setBlocked(true)
    }
  }

  function seek(value: number) {
    if (!ref.current || !duration) return
    const next = Math.max(0, Math.min(duration, value))
    ref.current.currentTime = next
    setPosition(next)
  }

  function toggleMute() {
    const media = ref.current
    if (!media) return
    if (media.volume === 0) {
      media.volume = 1
      media.muted = false
    } else {
      media.muted = !media.muted
    }
  }

  function changeVolume(value: number) {
    if (!ref.current) return
    ref.current.volume = value
    if (value > 0) ref.current.muted = false
  }

  function retry() {
    if (!ref.current || !hasSource) return
    setError(false)
    setBlocked(false)
    setBuffering(true)
    ref.current.load()
  }

  return {
    ref, events, playing, muted, volume, position, duration, buffering, error, blocked, hasSource,
    toggle, seek, toggleMute, changeVolume, retry
  }
}

export function MediaStatus({
  state: { hasSource, error, buffering, blocked, retry }
}: { state: Pick<ReturnType<typeof useMediaPlayback>, 'hasSource' | 'error' | 'buffering' | 'blocked' | 'retry'> }) {
  const message = !hasSource ? 'No media source available.' :
    error ? 'Unable to load this media.' :
    blocked ? 'Playback could not start. Try playing again.' :
    buffering ? 'Loading media…' : ''
  return (
    <div style={{ display: message ? 'flex' : undefined, alignItems: 'center', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
      <span role="status" aria-atomic="true">{message}</span>
      {hasSource && error && <Button type="button" size="sm" variant="secondary" onClick={retry}>Retry media</Button>}
    </div>
  )
}

export function MediaRange({
  label, value, max, width = '100%', disabled, valueText, onChange
}: {
  label: string
  value: number
  max: number
  width?: string | number
  disabled?: boolean
  valueText?: string
  onChange: (value: number) => void
}) {
  return <input type="range" aria-label={label} aria-valuetext={valueText} min={0} max={max || 1}
    step={1} value={Math.min(value, max)} disabled={disabled || max === 0}
    onChange={event => onChange(event.currentTarget.valueAsNumber)}
    style={{ width, margin: 0, minWidth: 0, accentColor: 'var(--media-range-accent, var(--brand-primary))', verticalAlign: 'middle' }} />
}

export function MediaTranscript({ children }: { children: ReactNode }) {
  return (
    <Accordion type="single" collapsible hoverEffect="underline">
      <AccordionItem value="transcript" title="Transcript">
        <Text as="div" size="sm">{children}</Text>
      </AccordionItem>
    </Accordion>
  )
}
