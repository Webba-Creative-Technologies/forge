import '../styles/video-player.css'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import {
  ClosedCaption20Regular, Settings20Regular, FullScreenMaximize20Regular, FullScreenMinimize20Regular, Pause20Filled, Play20Filled, PictureInPicture20Regular,
  SkipBack1020Filled, SkipForward1020Filled, Speaker220Regular, SpeakerMute20Regular
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Popover, PopoverContent, PopoverTrigger } from './Popover'
import { RadioGroup, RadioGroupItem } from './Radio'
import { formatMediaTime, MediaRange, MediaStatus, MediaTranscript, useMediaPlayback, type PlaybackProps } from './mediaPlayback'

export interface VideoTextTrack {
  src: string
  label: string
  srcLang: string
  kind?: 'captions' | 'subtitles' | 'descriptions' | 'chapters' | 'metadata'
  default?: boolean
}

export interface VideoPlayerProps extends PlaybackProps {
  poster?: string
  autoPlay?: boolean
  muted?: boolean
  loop?: boolean
  controls?: boolean
  width?: number | string
  height?: number | string
  ariaLabel?: string
  tracks?: VideoTextTrack[]
  crossOrigin?: 'anonymous' | 'use-credentials'
  className?: string
  style?: React.CSSProperties
}

export function VideoPlayer(props: VideoPlayerProps) {
  return <VideoPlayback key={props.src} {...props} />
}

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]
function VideoPlayback({
  poster, autoPlay = false, muted = false, loop = false, controls = true, width = '100%', height = 'auto',
  ariaLabel = 'Video player', tracks = [], crossOrigin, className, style, ...props
}: VideoPlayerProps) {
  const media = useMediaPlayback<HTMLVideoElement>(props, muted)
  const root = useRef<HTMLDivElement>(null)
  const transport = useRef<HTMLDivElement>(null)
  const clickTimer = useRef<ReturnType<typeof setTimeout>>()
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false)
  const [pipAvailable, setPipAvailable] = useState(false)
  const [inPip, setInPip] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [caption, setCaption] = useState('')
  const previousCaption = useRef('')
  const idleTimer = useRef<ReturnType<typeof setTimeout>>()
  const touch = useRef(false)
  const [idle, setIdle] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [bufferedEnd, setBufferedEnd] = useState(0)
  const disabled = !media.hasSource || media.error
  const audioMuted = media.muted || media.volume === 0
  const hideControls = media.playing && idle && !settingsOpen
  const captionTrack = caption === '' ? undefined : media.ref.current?.textTracks[Number(caption)]
  const captionOptions = tracks.map((track, index) => ({ track, index }))
    .filter(({ track }) => track.kind === undefined || track.kind === 'captions' || track.kind === 'subtitles')

  function revealControls() {
    clearTimeout(idleTimer.current)
    setIdle(false)
    idleTimer.current = setTimeout(() => setIdle(true), 2500)
  }

  useEffect(() => {
    if (media.playing) revealControls()
    else setIdle(false)
    return () => clearTimeout(idleTimer.current)
  }, [media.playing])

  useEffect(() => {
    const video = media.ref.current
    const bar = transport.current
    if (!video || !bar || !controls || !captionTrack || inPip) return
    const shifted = new Map<VTTCue, LineAlignSetting>()
    function redraw(cue: VTTCue) {
      // Changing an active cue's coordinates alone leaves a stale painted cue in Chromium.
      const track = cue.track
      if (track?.mode === 'showing' && Array.from(track.activeCues ?? []).includes(cue)) {
        track.removeCue(cue)
        track.addCue(cue)
      }
    }
    function restore(cue: VTTCue, align: LineAlignSetting) {
      cue.line = 'auto'
      cue.lineAlign = align
      cue.snapToLines = true
      shifted.delete(cue)
      redraw(cue)
    }
    function restoreAll() {
      shifted.forEach((align, cue) => restore(cue, align))
    }
    function placeCaptions() {
      if (!video || !bar || !captionTrack) return
      if (getComputedStyle(bar).pointerEvents === 'none') { restoreAll(); return }
      // Native WebVTT positions are relative to the rendered picture, excluding letterboxing.
      const box = video.getBoundingClientRect()
      if (!video.videoWidth || !box.height) return
      const pictureHeight = Math.min(box.height, box.width * video.videoHeight / video.videoWidth)
      const pictureTop = box.top + (box.height - pictureHeight) / 2
      const progressTop = bar.firstElementChild?.getBoundingClientRect().top ?? bar.getBoundingClientRect().top
      if (progressTop >= pictureTop + pictureHeight) { restoreAll(); return }
      const line = Math.max(0, Math.round((progressTop - pictureTop - 4) / pictureHeight * 100))
      const active = new Set(Array.from(captionTrack.activeCues ?? []))
      shifted.forEach((align, cue) => { if (!active.has(cue)) restore(cue, align) })
      for (const entry of active) {
        const cue = entry as VTTCue
        if (!shifted.has(cue)) {
          if (cue.line !== 'auto' || !cue.snapToLines || cue.vertical || cue.region) continue
          shifted.set(cue, cue.lineAlign)
        }
        if (cue.line === line) continue
        cue.snapToLines = false
        cue.lineAlign = 'end'
        cue.line = line
        redraw(cue)
      }
    }
    placeCaptions()
    const observer = new ResizeObserver(placeCaptions)
    observer.observe(video)
    observer.observe(bar)
    const player = root.current
    let frame = 0
    const afterFocusChange = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(placeCaptions)
    }
    player?.addEventListener('focusout', afterFocusChange)
    captionTrack.addEventListener('cuechange', placeCaptions)
    video.addEventListener('loadedmetadata', placeCaptions)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      player?.removeEventListener('focusout', afterFocusChange)
      captionTrack.removeEventListener('cuechange', placeCaptions)
      video.removeEventListener('loadedmetadata', placeCaptions)
      restoreAll()
    }
  }, [media.ref, captionTrack, controls, hideControls, inPip])

  useEffect(() => {
    const video = media.ref.current
    const container = root.current
    if (!video || !container) return
    const document = container.ownerDocument
    setFullscreenAvailable(Boolean(document.fullscreenEnabled && container.requestFullscreen))
    setPipAvailable(Boolean(document.pictureInPictureEnabled && video.requestPictureInPicture))
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === container)
    const syncPip = () => setInPip(document.pictureInPictureElement === video)
    const syncCaption = () => {
      const active = Array.from(video.textTracks).findIndex(track =>
        (track.kind === 'captions' || track.kind === 'subtitles') && track.mode === 'showing'
      )
      setCaption(active < 0 ? '' : String(active))
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    video.addEventListener('enterpictureinpicture', syncPip)
    video.addEventListener('leavepictureinpicture', syncPip)
    video.textTracks.addEventListener('change', syncCaption)
    video.textTracks.addEventListener('addtrack', syncCaption)
    video.textTracks.addEventListener('removetrack', syncCaption)
    syncCaption()
    return () => {
      clearTimeout(clickTimer.current)
      document.removeEventListener('fullscreenchange', syncFullscreen)
      video.removeEventListener('enterpictureinpicture', syncPip)
      video.removeEventListener('leavepictureinpicture', syncPip)
      video.textTracks.removeEventListener('change', syncCaption)
      video.textTracks.removeEventListener('addtrack', syncCaption)
      video.textTracks.removeEventListener('removetrack', syncCaption)
    }
  }, [media.ref])

  async function toggleFullscreen() {
    const element = root.current
    if (!element || !fullscreenAvailable) return
    try {
      if (element.ownerDocument.fullscreenElement === element) await element.ownerDocument.exitFullscreen()
      else await element.requestFullscreen()
    } catch { /* A browser or embedded document may disallow fullscreen. */ }
  }

  async function togglePip() {
    const video = media.ref.current
    if (!video || !pipAvailable) return
    try {
      if (video.ownerDocument.pictureInPictureElement === video) await video.ownerDocument.exitPictureInPicture()
      else await video.requestPictureInPicture()
    } catch { /* The browser may restrict picture-in-picture to playable media. */ }
  }

  function selectCaption(value: string) {
    const video = media.ref.current
    if (!video) return
    for (const [index, track] of Array.from(video.textTracks).entries()) {
      if (track.kind === 'captions' || track.kind === 'subtitles') {
        track.mode = String(index) === value ? 'showing' : 'disabled'
      }
    }
    if (value) previousCaption.current = value
    setCaption(value)
  }

  function toggleCaptions() {
    if (!captionOptions.length) return
    const preferred = captionOptions.find(({ index }) => String(index) === previousCaption.current)
      ?? captionOptions.find(({ track }) => track.default) ?? captionOptions[0]
    selectCaption(caption ? '' : String(preferred.index))
  }

  function skip(seconds: number) {
    if (media.ref.current) media.seek(media.ref.current.currentTime + seconds)
  }

  function handleShortcut(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    const seekBar = target.closest('.forge-video-progress')
    if (event.altKey || event.ctrlKey || event.metaKey || disabled || event.defaultPrevented ||
      target.closest('[role="dialog"], .forge-video-transcript, [contenteditable="true"]') ||
      (!seekBar && (target.matches('input, select, textarea') || (target !== event.currentTarget && event.key === ' ')))) return
    const actions: Record<string, () => unknown> = {
      ' ': media.toggle, k: media.toggle, m: media.toggleMute, f: toggleFullscreen, c: toggleCaptions,
      arrowleft: () => skip(-5), j: () => skip(-10),
      arrowright: () => skip(5), l: () => skip(10),
      arrowup: () => media.changeVolume(Math.min(1, (media.ref.current?.volume ?? 1) + 0.05)),
      arrowdown: () => media.changeVolume(Math.max(0, (media.ref.current?.volume ?? 1) - 0.05)),
      home: () => media.seek(0), end: () => media.seek(media.duration)
    }
    const action = /^[0-9]$/.test(event.key) ? () => media.seek(media.duration * Number(event.key) / 10) : actions[event.key.toLowerCase()]
    if (action) {
      event.preventDefault()
      revealControls()
      action()
    }
  }

  function handleVideoClick(detail: number) {
    clearTimeout(clickTimer.current)
    root.current?.focus({ preventScroll: true })
    revealControls()
    if (touch.current && controls && media.playing) return
    if (detail > 1) void toggleFullscreen()
    else clickTimer.current = setTimeout(() => void media.toggle(), 220)
  }

  const playButton = {
    icon: media.playing ? <Pause20Filled /> : <Play20Filled />,
    'aria-label': media.playing ? 'Pause video' : 'Play video',
    onClick: () => void media.toggle(),
    disabled
  }
  const button = { type: 'button', size: 'icon-sm', variant: 'ghost', className: 'forge-video-button' } as const
  const progress = media.duration ? media.position / media.duration * 100 : 0
  const buffered = media.duration ? bufferedEnd / media.duration * 100 : 0
  const volume = audioMuted ? 0 : Math.round(media.volume * 100)

  return (
    <div ref={root} className={['forge-video-player', className].filter(Boolean).join(' ')}
      role="group" aria-label={ariaLabel} tabIndex={0} onKeyDown={handleShortcut} style={{ width, ...style }}>
      <div className="forge-video-stage" style={{ height: height === 'auto' ? undefined : height }}
        onPointerMove={revealControls} onPointerDown={event => { touch.current = event.pointerType === 'touch'; revealControls() }}
        onFocusCapture={revealControls}>
        <video ref={media.ref} crossOrigin={crossOrigin} src={media.hasSource ? props.src : undefined} poster={poster} playsInline
          autoPlay={autoPlay} muted={muted} loop={loop} preload={props.preload ?? 'metadata'} {...media.events}
          onRateChange={event => setSpeed(event.currentTarget.playbackRate)}
          onProgress={event => {
            const ranges = event.currentTarget.buffered
            setBufferedEnd(ranges.length ? ranges.end(ranges.length - 1) : 0)
          }}
          onClick={event => handleVideoClick(event.detail)}>
          {tracks.map(track => <track key={`${track.kind}-${track.srcLang}-${track.src}`} src={track.src}
            label={track.label} srcLang={track.srcLang} kind={track.kind ?? 'captions'} default={track.default} />)}
        </video>
        {!disabled && !media.playing && (
          <Button type="button" {...playButton} size="icon-xl" variant="ghost" className="forge-video-center"
            tabIndex={controls ? -1 : undefined}
            onClick={() => { root.current?.focus({ preventScroll: true }); void media.toggle() }} />
        )}
        {controls && (
          <div ref={transport} className="forge-video-controls" data-hidden={hideControls}>
            <div className="forge-video-progress" style={{ '--video-progress': progress + '%', '--video-buffered': buffered + '%' } as CSSProperties}>
              <MediaRange label="Video position" value={media.position} max={media.duration} disabled={disabled}
                valueText={`${formatMediaTime(media.position)} of ${formatMediaTime(media.duration)}`} onChange={media.seek} />
            </div>
            <div className="forge-video-row">
              <Button {...button} {...playButton} />
              <Button {...button} className="forge-video-button forge-video-skip" aria-label="Rewind video 10 seconds"
                disabled={disabled || !media.duration} icon={<SkipBack1020Filled />} onClick={() => skip(-10)} />
              <Button {...button} className="forge-video-button forge-video-skip" aria-label="Forward video 10 seconds"
                disabled={disabled || !media.duration} icon={<SkipForward1020Filled />} onClick={() => skip(10)} />
              <div className="forge-video-volume" style={{ '--video-progress': volume + '%' } as CSSProperties}>
                <Button {...button} aria-label={audioMuted ? 'Unmute video' : 'Mute video'}
                  icon={audioMuted ? <SpeakerMute20Regular /> : <Speaker220Regular />} disabled={disabled} onClick={media.toggleMute} />
                <MediaRange label="Video volume" value={volume} max={100} disabled={disabled}
                  valueText={volume + '%'} onChange={value => media.changeVolume(value / 100)} />
              </div>
              <span className="forge-video-time" dir="ltr">{formatMediaTime(media.position)} / {formatMediaTime(media.duration)}</span>
              {captionOptions.length > 0 && <Button {...button} aria-label="Captions" aria-pressed={caption !== ''} disabled={disabled}
                icon={<ClosedCaption20Regular />} onClick={toggleCaptions} />}
              <Popover open={settingsOpen} onOpenChange={open => { setSettingsOpen(open); revealControls() }}>
                <PopoverTrigger><Button {...button} aria-label="Playback settings" disabled={disabled} icon={<Settings20Regular />}
                  onClick={event => event.currentTarget.focus({ preventScroll: true })} /></PopoverTrigger>
                <PopoverContent className="forge-video-settings-list" aria-label="Playback settings" side="top" align="end" width="auto"
                  container={fullscreen ? root.current : undefined}>
                  <RadioGroup label="Playback speed" value={String(speed)} onValueChange={value => {
                    if (media.ref.current) media.ref.current.playbackRate = Number(value)
                  }}>
                    <div className="forge-video-speeds">
                      {speeds.map(rate => <label key={rate} className="forge-video-setting"><RadioGroupItem value={String(rate)} />{rate}×</label>)}
                    </div>
                  </RadioGroup>
                  {captionOptions.length > 0 && <RadioGroup label="Caption language" value={caption} onValueChange={selectCaption}>
                    <label className="forge-video-setting"><RadioGroupItem value="" />Off</label>
                    {captionOptions.map(({ track, index }) => <label key={index} className="forge-video-setting"><RadioGroupItem value={String(index)} />{track.label}</label>)}
                  </RadioGroup>}
                </PopoverContent>
              </Popover>
              {pipAvailable && <Button {...button} className="forge-video-button forge-video-pip" aria-label="Picture in picture" aria-pressed={inPip}
                disabled={disabled} icon={<PictureInPicture20Regular />} onClick={() => void togglePip()} />}
              {fullscreenAvailable && <Button {...button} aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} disabled={!media.hasSource}
                icon={fullscreen ? <FullScreenMinimize20Regular /> : <FullScreenMaximize20Regular />} onClick={() => void toggleFullscreen()} />}
            </div>
          </div>
        )}
        <div className="forge-video-status"><MediaStatus state={media} /></div>
      </div>
      {props.transcript && <div className="forge-video-transcript"><MediaTranscript>{props.transcript}</MediaTranscript></div>}
    </div>
  )
}
