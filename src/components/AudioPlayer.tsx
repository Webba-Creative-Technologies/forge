import { isKeyboardFocus } from '../hooks/focusModality'
import { useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRepeatAll20Regular, FastForward20Regular, Pause20Filled, Play20Filled, Rewind20Regular,
  SkipBack1020Filled, SkipForward1020Filled, Speaker220Regular, SpeakerMute20Regular,
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Card } from './Card'
import { NativeSelect } from './NativeSelect'
import { Popover, PopoverContent, PopoverTrigger } from './Popover'
import { Text } from './Typography'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { formatMediaTime, MediaRange, MediaStatus, MediaTranscript, useMediaPlayback, type PlaybackProps } from './mediaPlayback'
import '../styles/audio-player.css'

export interface AudioPlayerProps extends PlaybackProps {
  /** @default 'default' */
  variant?: 'default' | 'compact' | 'card'
  title?: string
  artist?: string
  /** Artwork URL. Card mode expands the cover above the controls at content widths of 24rem or less. */
  cover?: string
  coverAlt?: string
  autoPlay?: boolean
  loop?: boolean
  /** Show volume controls inline at content widths of 42rem or more, or in a popover below that width. Defaults to false in compact mode and true otherwise. */
  showVolume?: boolean
  /** Show rewind and forward controls. Defaults to false in compact mode and true otherwise. */
  showSkipControls?: boolean
  /** Positive number of seconds per seek. @default 10 */
  skipSeconds?: number
  /** Show the repeat toggle. Defaults to false in compact mode and true otherwise. */
  showLoop?: boolean
  /** Offer native playback speed selection from 0.5x to 2x. @default false */
  showPlaybackRate?: boolean
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}

const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2]

export function AudioPlayer(props: AudioPlayerProps) {
  return <AudioPlayback key={props.src} {...props} />
}

interface VolumeProps {
  muted: boolean
  volume: number
  disabled: boolean
  toggleMute: () => void
  changeVolume: (volume: number) => void
}

function VolumeControl(props: VolumeProps) {
  const slot = useRef<HTMLDivElement>(null)
  const [inline, setInline] = useState(false)
  useBrowserLayoutEffect(() => {
    const element = slot.current
    if (!element) return
    // The slot changes width at the CSS container breakpoint, including on text zoom.
    const update = () => setInline(getComputedStyle(element).getPropertyValue('--audio-inline-volume').trim() === '1')
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <div ref={slot} className="forge-audio-volume">
    {inline ? <>
      <Button variant="ghost" type="button" aria-label={props.muted ? 'Unmute audio' : 'Mute audio'} size="icon-sm"
        icon={props.muted ? <SpeakerMute20Regular /> : <Speaker220Regular />} disabled={props.disabled} onClick={props.toggleMute} />
      <MediaRange label="Audio volume" value={props.muted ? 0 : Math.round(props.volume * 100)} max={100}
        disabled={props.disabled} onChange={value => props.changeVolume(value / 100)} />
    </> : <VolumePopover {...props} />}
  </div>
}

function VolumePopover({ muted, volume, disabled, toggleMute, changeVolume }: VolumeProps) {
  const [mode, setMode] = useState<'hover' | 'focus' | 'pinned' | null>(null)
  const trigger = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [portal, setPortal] = useState<HTMLElement | null>(null)
  useBrowserLayoutEffect(() => {
    setPortal(trigger.current?.closest<HTMLElement>('[data-forge-reduce-motion]') ?? null)
  }, [])
  const icon = muted ? <SpeakerMute20Regular /> : <Speaker220Regular />

  function isInside(target: EventTarget | null) {
    return target instanceof Node && (trigger.current?.contains(target) || panel.current?.contains(target))
  }

  return <Popover open={!disabled && mode !== null} onOpenChange={open => setMode(open ? 'pinned' : null)}
    ariaLabel="Volume controls">
    <PopoverTrigger ref={trigger}
      onPointerEnter={event => { if (!disabled && event.pointerType !== 'touch') setMode(current => current ?? 'hover') }}
      onPointerLeave={event => { if (mode === 'hover' && !isInside(event.relatedTarget)) setMode(null) }}
      onFocus={event => { if (!disabled && isKeyboardFocus(event.target)) setMode('focus') }}
      onBlur={event => { if (!isInside(event.relatedTarget)) setMode(null) }}
      onClick={event => {
        event.preventDefault()
        if (!disabled) setMode(current => current === 'pinned' ? null : 'pinned')
      }}>
      <Button variant="ghost" type="button" aria-label="Volume controls" size="icon-sm" icon={icon} disabled={disabled} />
    </PopoverTrigger>
    <PopoverContent ref={panel} container={portal} side="top" align="end" sideOffset={0} width="auto"
      className="forge-audio-volume-panel" style={{ padding: 'var(--spacing-sm)', backgroundColor: 'var(--bg-elevated)' }}
      onPointerLeave={event => { if (mode === 'hover' && !isInside(event.relatedTarget)) setMode(null) }}
      onFocus={() => setMode(current => current === 'pinned' ? current : 'focus')}
      onBlur={event => { if (!isInside(event.relatedTarget)) setMode(null) }}>
      <MediaRange label="Audio volume" value={muted ? 0 : Math.round(volume * 100)} max={100}
        width="6rem" onChange={value => changeVolume(value / 100)} />
      <Button variant="ghost" type="button" aria-label={muted ? 'Unmute audio' : 'Mute audio'} size="icon-sm"
        icon={icon} onClick={toggleMute} />
    </PopoverContent>
  </Popover>
}

function AudioPlayback({
  variant = 'default', title, artist, cover, coverAlt = '', autoPlay = false, loop = false,
  showVolume = variant !== 'compact', showSkipControls = variant !== 'compact', skipSeconds = 10,
  showLoop = variant !== 'compact', showPlaybackRate = false, ariaLabel, className, style, ...props
}: AudioPlayerProps) {
  const media = useMediaPlayback<HTMLAudioElement>(props)
  const [loopOverride, setLoopOverride] = useState<boolean>()
  const [rate, setRate] = useState(1)
  const looping = loopOverride ?? loop
  const disabled = !media.hasSource || media.error
  const muted = media.muted || media.volume === 0
  const compact = variant === 'compact'
  const offset = Number.isFinite(skipSeconds) && skipSeconds > 0 ? skipSeconds : 10
  const intervalLabel = offset + (offset === 1 ? ' second' : ' seconds')
  const elapsed = formatMediaTime(media.position)
  const duration = formatMediaTime(media.duration)
  const artwork = cover && <img className="forge-audio-cover" src={cover} alt={coverAlt} loading="lazy" decoding="async" />
  const metadata = (title || artist) && <div className="forge-audio-metadata">
    {title && <Text as="span" size={variant === 'card' ? 'lg' : 'sm'} weight="semibold" style={{ lineHeight: 1.25 }}>{title}</Text>}
    {artist && <Text as="span" size="xs" color="secondary" style={{ lineHeight: 1.25 }}>{artist}</Text>}
  </div>

  const track = (artwork || metadata) && <div className="forge-audio-track">
    {artwork}{metadata}
  </div>
  const options = (showVolume || showPlaybackRate) && <div className="forge-audio-options">
    {showPlaybackRate && <NativeSelect aria-label="Playback speed" size="sm" fullWidth={false}
      disabled={disabled} value={rate} onValueChange={value => {
        if (media.ref.current) media.ref.current.playbackRate = Number(value)
      }}>
      {playbackRates.map(value => <option key={value} value={value}>{value}×</option>)}
    </NativeSelect>}
    {showVolume && <VolumeControl muted={muted} volume={media.volume} disabled={disabled}
      toggleMute={media.toggleMute} changeVolume={media.changeVolume} />}
  </div>

  const transport = <div className="forge-audio-transport">
    {showSkipControls && <Button variant="ghost" type="button" className="forge-audio-back" size="icon-sm" aria-label={'Rewind audio ' + intervalLabel}
      disabled={disabled || !media.duration} icon={offset === 10 ? <SkipBack1020Filled /> : <Rewind20Regular />}
      onClick={() => media.seek((media.ref.current?.currentTime ?? media.position) - offset)} />}
    <Button type="button" className="forge-audio-play" style={{ borderRadius: '50%', boxShadow: 'none' }}
      aria-label={media.playing ? 'Pause audio' : 'Play audio'}
      size="icon-sm" variant="primary" icon={media.playing ? <Pause20Filled /> : <Play20Filled />}
      onClick={() => void media.toggle()} disabled={disabled} />
    {showSkipControls && <Button variant="ghost" type="button" className="forge-audio-forward" size="icon-sm" aria-label={'Forward audio ' + intervalLabel}
      disabled={disabled || !media.duration} icon={offset === 10 ? <SkipForward1020Filled /> : <FastForward20Regular />}
      onClick={() => media.seek((media.ref.current?.currentTime ?? media.position) + offset)} />}
    {showLoop && <Button type="button" className="forge-audio-loop" aria-label="Loop audio" icon={<ArrowRepeatAll20Regular />}
      aria-pressed={looping} size="icon-sm" variant={looping ? 'secondary' : 'ghost'} disabled={disabled}
      onClick={() => setLoopOverride(!looping)} />}
  </div>
  const timeline = <div className="forge-audio-timeline"
    style={{
      '--audio-progress': (media.duration ? 100 * media.position / media.duration : 0) + '%',
      '--audio-time-width': Math.max(duration.length, elapsed.length) + 'ch',
    } as CSSProperties}>
    <span>{elapsed}</span>
    <MediaRange label="Audio position" value={media.position} max={media.duration}
      valueText={elapsed + ' of ' + duration} disabled={disabled} onChange={media.seek} />
    <span>{duration}</span>
  </div>

  return (
    <Card role="group" aria-label={ariaLabel || title || 'Audio player'} variant="outlined" padding={compact ? 'sm' : 'md'}
      data-audio-player="" data-variant={variant} className={className} style={style}>
      <audio ref={media.ref} src={media.hasSource ? props.src : undefined} autoPlay={autoPlay} loop={looping}
        preload={props.preload ?? 'metadata'} {...media.events} onRateChange={event => setRate(event.currentTarget.playbackRate)} />
      <div className="forge-audio-layout">
        {track}
        <div className="forge-audio-main">{transport}{timeline}</div>
        {options}
      </div>
      <MediaStatus state={media} />
      {props.transcript && <MediaTranscript>{props.transcript}</MediaTranscript>}
    </Card>
  )
}
