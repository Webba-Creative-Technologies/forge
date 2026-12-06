import '../styles/lightbox.css'
import { useState, useEffect, useCallback, useId, useRef, type MutableRefObject, type RefObject, type ReactNode } from 'react'
import { useInteractionState } from '../hooks/useInteractionState'
import { ModalLayerContext, useModalLayer } from '../hooks/useModalLayer'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { createPortal } from 'react-dom'
import {
  Dismiss24Regular,
  ChevronLeft24Regular,
  ChevronRight24Regular,
  ZoomIn20Regular,
  ZoomOut20Regular,
  ArrowDownload20Regular
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import { Text } from './Typography'
import { Z_INDEX } from '../constants'

// TYPES
export interface GalleryImage {
  src: string
  alt?: string
  thumbnail?: string
  title?: string
  description?: string
}

// IMAGE TILE (Clickable image with hover effects)
export interface ImageTileProps {
  src: string
  alt?: string
  ariaLabel?: string
  aspectRatio?: string
  rounded?: boolean
  onClick?: () => void
  selected?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  style?: React.CSSProperties
}

export function ImageTile(props: ImageTileProps) {
  return <GalleryTile {...props} />
}

function GalleryTile({
  src,
  alt = '',
  ariaLabel,
  aspectRatio = '1 / 1',
  rounded = true,
  onClick,
  selected,
  size = 'md',
  className,
  style,
  openingTile
}: ImageTileProps & { openingTile?: MutableRefObject<HTMLElement | null> }) {
  const { hovered, pressed, focused, bind } = useInteractionState({ enabled: !!onClick })
  const reducedMotion = useReducedMotion()

  const sizeStyles = {
    sm: { width: 56, height: 56 },
    md: { width: undefined, height: undefined },
    lg: { width: undefined, height: undefined }
  }

  const Tile = onClick ? 'button' : 'div'
  return (
    <Tile
      {...(onClick ? {
        type: 'button' as const,
        'aria-label': ariaLabel || alt || 'View image',
        'aria-current': selected || undefined,
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          if (openingTile) openingTile.current = event.currentTarget
          event.currentTarget.focus({ preventScroll: true })
          onClick()
        }
      } : {})}
      {...bind}
      className={`image-tile transition-normal ${className || ''}`}
      style={{
        position: 'relative',
        aspectRatio: size === 'sm' ? undefined : aspectRatio,
        overflow: 'hidden',
        border: selected ? '2px solid var(--image-tile-selection, var(--brand-primary))' : '2px solid transparent',
        padding: 0,
        cursor: onClick ? 'pointer' : 'default',
        borderRadius: rounded ? 'var(--radius-md)' : 0,
        backgroundColor: 'var(--bg-tertiary)',
        transition: reducedMotion ? 'none' : 'transform 0.15s ease',
        transform: reducedMotion ? undefined : pressed ? 'scale(0.95)' : hovered ? 'scale(1.05)' : undefined,
        outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined,
        outlineOffset: 2,
        ...sizeStyles[size],
        ...style
      }}
    >
      <TilePicture key={src} src={src} alt={alt} aspectRatio={aspectRatio} />
      {/* Overlay - visible on hover */}
      {onClick && selected === undefined && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            color: 'white',
            opacity: hovered ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 0.15s ease'
          }}
        >
          <ZoomIn20Regular style={{ fontSize: 24 }} />
        </div>
      )}
    </Tile>
  )
}

function TilePicture({ src, alt, aspectRatio }: { src: string; alt: string; aspectRatio: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return <span role={alt ? 'img' : undefined} aria-label={alt || undefined}
      style={{ display: 'grid', placeItems: 'center', minHeight: '100%', aspectRatio }}>
      <span aria-hidden={Boolean(alt)}>Image unavailable</span>
    </span>
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" className="image-tile-img"
    onError={() => setFailed(true)} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
}

// IMAGE GALLERY
export interface LightboxOptions {
  ariaLabel?: string
  /** Show the filmstrip when there are multiple images. */
  showThumbnails?: boolean
  /** Include a download action for the displayed source. */
  showDownload?: boolean
  /** Surface behind the viewer. */
  backdrop?: 'opaque' | 'translucent'
  /** Include the visual title and description below the image. */
  showCaptions?: boolean
  /** Expressive opens from the activated thumbnail. */
  animation?: 'default' | 'expressive'
}

export interface ImageGalleryProps {
  lightboxOptions?: LightboxOptions
  images: GalleryImage[]
  columns?: 2 | 3 | 4 | 5
  gap?: number
  aspectRatio?: 'square' | '4/3' | '16/9' | 'auto'
  rounded?: boolean
  ariaLabel?: string
  emptyMessage?: ReactNode
  className?: string
  style?: React.CSSProperties
}

export function ImageGallery({
  images,
  columns = 3,
  gap = 8,
  aspectRatio = 'square',
  rounded = true,
  ariaLabel = 'Image gallery',
  emptyMessage = 'No images available.',
  lightboxOptions,
  className,
  style
}: ImageGalleryProps) {
  const gallery = useRef<HTMLDivElement>(null)
  const openingTile = useRef<HTMLElement | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  useEffect(() => {
    if (lightboxIndex !== null && !images[lightboxIndex]) setLightboxIndex(null)
  }, [images, lightboxIndex])

  const aspectRatios = {
    square: '1 / 1',
    '4/3': '4 / 3',
    '16/9': '16 / 9',
    auto: 'auto'
  }

  return (
    <>
      <div
        ref={gallery} className={className}
        role="group"
        aria-label={ariaLabel}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          alignItems: aspectRatio === 'auto' ? 'start' : undefined,
          gap,
          ...style
        }}
      >
        {images.map((image, index) => (
          <GalleryTile openingTile={openingTile}
            key={index}
            src={image.thumbnail || image.src}
            alt={image.alt ?? image.title}
            ariaLabel={image.alt || image.title || `View image ${index + 1}`}
            aspectRatio={aspectRatios[aspectRatio]}
            rounded={rounded}
            onClick={() => setLightboxIndex(index)}
          />
        ))}
        {!images.length && <Text color="secondary" style={{ gridColumn: '1 / -1' }}>{emptyMessage}</Text>}
      </div>

      {lightboxIndex !== null && images[lightboxIndex] && (
        <Lightbox
          {...lightboxOptions} originRef={openingTile}
          getOrigin={index => gallery.current?.children.item(index) as HTMLElement | null}
          images={images}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  )
}

// LIGHTBOX
export interface LightboxProps extends LightboxOptions {
  /** Source for expressive opening and return when dismissing the opening image. */
  originRef?: RefObject<HTMLElement | null>
  /** Return the thumbnail for the displayed index when dismissing a standalone viewer. */
  getOrigin?: (index: number) => HTMLElement | null
  images: GalleryImage[]
  currentIndex: number
  onClose: () => void
  onNavigate: (index: number) => void
}

export function Lightbox({
  images,
  currentIndex,
  onClose,
  onNavigate,
  ariaLabel = 'Image viewer',
  showThumbnails = true,
  showDownload = true,
  backdrop = 'opaque',
  showCaptions = true,
  animation = 'default',
  originRef,
  getOrigin
}: LightboxProps) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStart = useRef<{ x: number; y: number } | null>(null)
  const panStart = useRef({ x: 0, y: 0 })
  const swipeStart = useRef<{ x: number; y: number; finger: number } | null>(null)
  const ignoreBackdropUntil = useRef(0)
  const thumbnailStrip = useRef<HTMLDivElement>(null)
  const pendingArrowFocus = useRef<'left' | 'right' | null>(null)
  const captionId = useId()
  const reducedMotion = useReducedMotion()

  const currentImage = images[currentIndex]
  const openingImage = useRef<{ index: number; src: string; hasNavigated: boolean }>()
  const matchesOpener = !openingImage.current ||
    (openingImage.current.index === currentIndex && openingImage.current.src === currentImage?.src)
  const isOpeningImage = matchesOpener && !openingImage.current?.hasNavigated
  useBrowserLayoutEffect(() => {
    if (!currentImage) openingImage.current = undefined
    else if (openingImage.current === undefined) openingImage.current = { index: currentIndex, src: currentImage.src, hasNavigated: false }
    else if (!matchesOpener) openingImage.current.hasNavigated = true
  }, [currentIndex, currentImage?.src, matchesOpener])
  const hasNext = currentIndex < images.length - 1
  const hasPrev = currentIndex > 0
  const stopEntrance = useRef<(() => void) | undefined>()
  const exitMotion = useRef<{ cancel: () => void; finish: () => void }>()
  const closeCallback = useRef(onClose)
  useBrowserLayoutEffect(() => { closeCallback.current = onClose }, [onClose])
  const layer = useModalLayer({ open: Boolean(currentImage), onClose: requestDismiss })
  useBrowserLayoutEffect(() => () => {
    exitMotion.current?.cancel()
    exitMotion.current = undefined
  }, [currentIndex, currentImage?.src])
  useBrowserLayoutEffect(() => {
    if (reducedMotion || animation !== 'expressive') exitMotion.current?.finish()
  }, [reducedMotion, animation])

  function requestDismiss(): void {
    if (exitMotion.current) return
    if (animation !== 'expressive' || reducedMotion) { closeCallback.current(); return }
    const dialog = layer.dialogRef.current
    const picture = dialog?.querySelector<HTMLImageElement>('.forge-lightbox-stage > img')
    const destination = getOrigin ? getOrigin(currentIndex) : matchesOpener ? originRef?.current : null
    if (dialog && picture?.naturalWidth && destination?.isConnected) {
      exitMotion.current = animateLightboxExit(destination, picture, dialog, () => stopEntrance.current?.(), () => {
        closeCallback.current()
      }, () => { exitMotion.current = undefined })
      if (exitMotion.current) return
    }
    closeCallback.current()
  }

  const recenter = useCallback(() => {
    dragStart.current = null
    swipeStart.current = null
    setIsDragging(false)
    setPan({ x: 0, y: 0 })
  }, [])

  const handleReset = useCallback(() => {
    recenter()
    setZoom(1)
  }, [recenter])

  useEffect(handleReset, [currentIndex, currentImage?.src, handleReset])
  useEffect(() => {
    if (zoom === 1) recenter()
  }, [zoom, recenter])

  useBrowserLayoutEffect(() => {
    const strip = thumbnailStrip.current
    const selected = strip?.querySelector<HTMLElement>('[aria-current="true"]')
    if (strip && selected) {
      const stripRect = strip.getBoundingClientRect()
      const rect = selected.getBoundingClientRect()
      if (rect.left < stripRect.left) strip.scrollLeft += rect.left - stripRect.left
      else if (rect.right > stripRect.right) strip.scrollLeft += rect.right - stripRect.right
    }
    const direction = pendingArrowFocus.current
    if (direction) {
      layer.dialogRef.current?.querySelector<HTMLButtonElement>(`[data-lightbox-nav="${direction}"]`)?.focus({ preventScroll: true })
      pendingArrowFocus.current = null
    }
  }, [currentIndex, images.length, showThumbnails, layer.dialogRef])

  function navigateTo(index: number) {
    const focusedArrow = layer.dialogRef.current?.ownerDocument.activeElement?.getAttribute('data-lightbox-nav')
    if (focusedArrow === 'right' && index === images.length - 1) pendingArrowFocus.current = 'left'
    else if (focusedArrow === 'left' && index === 0) pendingArrowFocus.current = 'right'
    onNavigate(index)
  }
  function handleNext() {
    if (hasNext) navigateTo(currentIndex + 1)
  }
  function handlePrev() {
    if (hasPrev) navigateTo(currentIndex - 1)
  }

  function adjustZoom(delta: number) {
    if (delta < 0) recenter()
    // Wheel and keyboard steps can be mixed; keep the displayed 100% exactly at fit.
    setZoom(value => Math.min(3, Math.max(0.5, Math.round((value + delta) * 100) / 100)))
  }
  function handleWheel(event: React.WheelEvent) {
    if (event.deltaY !== 0) adjustZoom(event.deltaY > 0 ? -0.15 : 0.15)
  }

  // Pan handlers - left click when zoomed OR middle click always
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('button')) return
    // Middle click (button 1) = pan mode always
    if (e.button === 1) {
      e.preventDefault()
      setIsDragging(true)
      dragStart.current = { x: e.clientX, y: e.clientY }
      panStart.current = { ...pan }
      return
    }
    // Left click = pan only when zoomed
    if (e.button === 0 && zoom > 1) {
      e.preventDefault()
      setIsDragging(true)
      dragStart.current = { x: e.clientX, y: e.clientY }
      panStart.current = { ...pan }
    }
  }, [zoom, pan])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragStart.current) return
    const dx = e.clientX - dragStart.current.x
    const dy = e.clientY - dragStart.current.y
    setPan({
      x: panStart.current.x + dx,
      y: panStart.current.y + dy
    })
  }, [isDragging])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  function handleTouchStart(event: React.TouchEvent) {
    swipeStart.current = null
    if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest('button'))) {
      setIsDragging(false)
      return
    }
    const touch = event.touches[0]
    if (zoom === 1) {
      swipeStart.current = { x: touch.clientX, y: touch.clientY, finger: touch.identifier }
    } else if (zoom > 1) {
      setIsDragging(true)
      dragStart.current = { x: touch.clientX, y: touch.clientY }
      panStart.current = { ...pan }
    }
  }

  function handleTouchMove(event: React.TouchEvent) {
    if (event.touches.length !== 1) {
      swipeStart.current = null
      setIsDragging(false)
      return
    }
    if (!isDragging || !dragStart.current || zoom <= 1) return
    const touch = event.touches[0]
    setPan({
      x: panStart.current.x + touch.clientX - dragStart.current.x,
      y: panStart.current.y + touch.clientY - dragStart.current.y
    })
  }

  function stopTouch() {
    swipeStart.current = null
    setIsDragging(false)
  }
  function handleTouchEnd(event: React.TouchEvent) {
    const start = swipeStart.current
    stopTouch()
    const touch = event.changedTouches[0]
    if (!start || !touch || touch.identifier !== start.finger || event.touches.length || zoom !== 1) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.hypot(dx, dy) > 10) ignoreBackdropUntil.current = performance.now() + 400
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) handleNext()
      else handlePrev()
    }
  }

  const handleDoubleClick = useCallback(() => {
    if (zoom === 1) {
      setZoom(2)
    } else {
      handleReset()
    }
  }, [zoom, handleReset])

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key === 'ArrowRight') handleNext()
    else if (event.key === 'ArrowLeft') handlePrev()
    else if (event.key === '+' || event.key === '=') adjustZoom(0.25)
    else if (event.key === '-') adjustZoom(-0.25)
    else if (event.key === '0') handleReset()
    else return
    event.preventDefault()
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = currentImage.src
    link.download = currentImage.title || `image-${currentIndex + 1}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const atFit = zoom === 1 && pan.x === 0 && pan.y === 0

  if (!currentImage || typeof document === 'undefined') return null

  return createPortal(
    <ModalLayerContext.Provider value={layer.id}>
    <div
      className="forge-lightbox" data-backdrop={backdrop} data-animation={animation}
      style={{ zIndex: `calc(${Z_INDEX.modal} + var(--forge-modal-layer-offset, 0))`, ...(reducedMotion && { animation: 'none' }) }}
      ref={layer.attachDialog}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-describedby={showCaptions && (currentImage.title || currentImage.description) ? captionId : undefined}
      tabIndex={-1}
      onClick={layer.dismiss}
      onKeyDownCapture={event => {
        if (exitMotion.current) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (event.key !== 'Escape' || event.nativeEvent.isComposing || !(event.target instanceof Element)) return
        if (event.target.closest('[role="dialog"], [role="alertdialog"]') !== event.currentTarget) return
        // A toolbar tooltip may already have consumed Escape in document capture.
        // The same keystroke dismisses this viewer; the layer checks modal ownership.
        event.preventDefault()
        layer.dismiss()
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="forge-lightbox-toolbar" onClick={event => event.stopPropagation()}>
        <span className="forge-lightbox-count" role="status">{currentIndex + 1} / {images.length}</span>
        <div className="forge-lightbox-tools">
          <Tooltip content="Zoom out (-)" position="bottom">
            <Button type="button" aria-label="Zoom out" icon={<ZoomOut20Regular />} size="icon-sm"
              variant="ghost" onClick={() => adjustZoom(-0.25)} disabled={zoom <= 0.5} />
          </Tooltip>
          <Tooltip content="Reset zoom (0)" position="bottom">
            <Button type="button" aria-label="Reset zoom" size="sm" compact className="forge-lightbox-zoom"
              variant="ghost" onClick={atFit ? undefined : handleReset} aria-disabled={atFit} style={{ cursor: atFit ? 'default' : 'pointer' }}>
              {Math.round(zoom * 100)}%
            </Button>
          </Tooltip>
          <Tooltip content="Zoom in (+)" position="bottom">
            <Button type="button" aria-label="Zoom in" icon={<ZoomIn20Regular />} size="icon-sm"
              variant="ghost" onClick={() => adjustZoom(0.25)} disabled={zoom >= 3} />
          </Tooltip>
          {showDownload && <Tooltip content="Download" position="bottom">
            <Button type="button" aria-label="Download image" icon={<ArrowDownload20Regular />} size="icon-sm"
              variant="ghost" onClick={handleDownload} />
          </Tooltip>}
          <Button type="button" ref={layer.initialFocusRef} data-lightbox-dismiss="" aria-label="Close image viewer" title="Close (Esc)"
            icon={<Dismiss24Regular />} size="icon-sm" variant="ghost" onClick={layer.dismiss} />
        </div>
      </div>
      <div className="forge-lightbox-stage"
        onClick={event => {
          event.stopPropagation()
          if (zoom !== 1 || event.target !== event.currentTarget || performance.now() < ignoreBackdropUntil.current) return
          const image = event.currentTarget.querySelector('img')?.getBoundingClientRect()
          if (image && (event.clientX < image.left || event.clientX > image.right || event.clientY < image.top || event.clientY > image.bottom)) layer.dismiss()
        }}
        onDoubleClick={event => { if (!(event.target instanceof Element && event.target.closest('button'))) handleDoubleClick() }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onAuxClick={(e) => e.preventDefault()} // Prevent middle-click default behavior
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={stopTouch}
        style={{ cursor: isDragging ? 'grabbing' : zoom > 1 ? 'grab' : 'zoom-in', touchAction: zoom > 1 ? 'none' : 'pan-y pinch-zoom' }}
      >
        <LightboxPicture
          key={currentIndex + ':' + currentImage.src}
          stopEntrance={stopEntrance}
          originRef={isOpeningImage && animation === 'expressive' && !reducedMotion ? originRef : undefined}
          src={currentImage.src}
          alt={currentImage.alt ?? currentImage.title ?? ''}
          pictureStyle={{
            transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
            transition: isDragging || reducedMotion ? 'none' : 'transform 0.2s ease',
            borderRadius: 'var(--radius-xs)',
            pointerEvents: 'none'
          }}
        />

        {/* Navigation arrows */}
        {hasPrev && (
          <LightboxNavButton
            onClick={(e) => { e.stopPropagation(); handlePrev() }}
            position="left"
            tooltip="Previous (←)"
          >
            <ChevronLeft24Regular />
          </LightboxNavButton>
        )}
        {hasNext && (
          <LightboxNavButton
            onClick={(e) => { e.stopPropagation(); handleNext() }}
            position="right"
            tooltip="Next (→)"
          >
            <ChevronRight24Regular />
          </LightboxNavButton>
        )}
      </div>

      {/* Caption */}
      {showCaptions && (currentImage.title || currentImage.description) && (
        <div
          id={captionId} className="forge-lightbox-caption" onClick={event => event.stopPropagation()}
        >
          {currentImage.title && <strong>{currentImage.title}</strong>}
          {currentImage.description && <p>{currentImage.description}</p>}
        </div>
      )}

      {/* Thumbnails */}
      {showThumbnails && images.length > 1 && (
        <div onClick={event => event.stopPropagation()} ref={thumbnailStrip} role="group" aria-label="Image thumbnails"
          className="forge-lightbox-thumbnails forge-scrollbar-thin">
          {images.map((img, index) => (
            <ImageTile
              key={index}
              src={img.thumbnail || img.src}
              alt=""
              ariaLabel={`View image ${index + 1}${img.alt || img.title ? `: ${img.alt || img.title}` : ''}`}
              size="sm"
              selected={index === currentIndex}
              rounded
              onClick={() => { handleReset(); onNavigate(index) }}
              style={{
                opacity: index === currentIndex ? 1 : 0.76,
                width: 'var(--lightbox-thumbnail-size)', height: 'var(--lightbox-thumbnail-size)',
                flexShrink: 0, transform: 'none'
              }}
              className="lightbox-thumbnail"
            />
          ))}
        </div>
      )}
    </div>
    </ModalLayerContext.Provider>, document.body
  )
}

function lightboxOrigin(origin: HTMLElement, target: HTMLImageElement) {
  const view = target.ownerDocument.defaultView
  if (!view || origin.ownerDocument !== target.ownerDocument || typeof target.animate !== 'function') return
  const thumbnail = origin.tagName === 'IMG' ? origin as HTMLImageElement : origin.querySelector('img')
  const paint = view.getComputedStyle(thumbnail ?? origin)
  if (paint.opacity === '0' || (paint.visibility !== 'visible' && !target.hasAttribute('data-lightbox-morph'))) return
  const rect = origin.getBoundingClientRect()
  const scaleX = rect.width / (origin.offsetWidth || rect.width || 1)
  const scaleY = rect.height / (origin.offsetHeight || rect.height || 1)
  const inner = {
    left: rect.left + origin.clientLeft * scaleX, top: rect.top + origin.clientTop * scaleY,
    width: origin.clientWidth * scaleX, height: origin.clientHeight * scaleY,
  }
  const imageRect = thumbnail?.getBoundingClientRect()
  const left = Math.max(inner.left, imageRect?.left ?? inner.left)
  const top = Math.max(inner.top, imageRect?.top ?? inner.top)
  const start = {
    left, top,
    width: Math.max(0, Math.min(inner.left + inner.width, imageRect?.right ?? Infinity) - left),
    height: Math.max(0, Math.min(inner.top + inner.height, imageRect?.bottom ?? Infinity) - top),
  }
  const motionScale = parseFloat(view.getComputedStyle(origin).getPropertyValue('--motion-scale'))
  if (motionScale === 0 || !start.width || !start.height) return
  let visibleLeft = Math.max(start.left, 0), visibleRight = Math.min(start.left + start.width, view.innerWidth)
  let visibleTop = Math.max(start.top, 0), visibleBottom = Math.min(start.top + start.height, view.innerHeight)
  for (let parent = origin.parentElement; parent && parent !== origin.ownerDocument.body; parent = parent.parentElement) {
    const paint = view.getComputedStyle(parent)
    if (paint.overflowX === 'visible' && paint.overflowY === 'visible') continue
    const bounds = parent.getBoundingClientRect()
    if (paint.overflowX !== 'visible') {
      visibleLeft = Math.max(visibleLeft, bounds.left)
      visibleRight = Math.min(visibleRight, bounds.right)
    }
    if (paint.overflowY !== 'visible') {
      visibleTop = Math.max(visibleTop, bounds.top)
      visibleBottom = Math.min(visibleBottom, bounds.bottom)
    }
  }
  if (visibleLeft >= visibleRight || visibleTop >= visibleBottom) return

  return { thumbnail, rect: start, radius: view.getComputedStyle(origin).borderRadius,
    duration: 360 * (Number.isFinite(motionScale) ? Math.min(motionScale, 2) : 1) }
}

function framePixels(box: Pick<DOMRect, 'top' | 'left' | 'width' | 'height'>) {
  return { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' }
}

function animateLightboxExit(origin: HTMLElement, picture: HTMLImageElement, dialog: HTMLElement,
  stopEntrance: () => void, onClose: () => void, onCleanup: () => void) {
  const view = picture.ownerDocument.defaultView
  const geometry = lightboxOrigin(origin, picture)
  if (!view || !geometry) return
  // Capture the painted frame before removing any entrance or zoom transform.
  const from = picture.getBoundingClientRect()
  if (!from.width || !from.height) return
  const startRadius = view.getComputedStyle(picture).borderRadius
  const stage = picture.parentElement!.getBoundingClientRect()
  const wasOpening = picture.hasAttribute('data-lightbox-morph')
  const crop = wasOpening ? [0, 0, 0, 0] : [
    stage.top - from.top, from.right - stage.right, from.bottom - stage.bottom, stage.left - from.left,
  ]
  stopEntrance()
  const visibility = geometry.thumbnail?.style.visibility
  if (geometry.thumbnail) geometry.thumbnail.style.visibility = 'hidden'
  picture.setAttribute('data-lightbox-exit', '')
  dialog.setAttribute('data-lightbox-closing', '')
  const timing = { duration: geometry.duration, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' } as const
  const motion = picture.animate([
    { ...framePixels(from), transform: 'none', borderRadius: startRadius,
      clipPath: 'inset(' + crop.map(value => Math.max(0, value) + 'px').join(' ') + ')' },
    { ...framePixels(geometry.rect), transform: 'none', borderRadius: geometry.radius, clipPath: 'inset(0px)' },
  ], timing)
  const backdrop = dialog.animate([
    { backgroundColor: view.getComputedStyle(dialog).backgroundColor }, { backgroundColor: 'transparent' },
  ], timing)
  let closed = false
  let frame = 0
  function cancel() {
    view!.removeEventListener('resize', finish)
    view!.cancelAnimationFrame(frame)
    motion.onfinish = motion.oncancel = null
    motion.cancel()
    backdrop.cancel()
    picture.removeAttribute('data-lightbox-exit')
    dialog.removeAttribute('data-lightbox-closing')
    if (geometry?.thumbnail && visibility !== undefined) geometry.thumbnail.style.visibility = visibility
    onCleanup()
  }
  function finish() {
    if (closed) return
    closed = true
    // Keep the landing frame through the parent's update. If the owner elects
    // to stay open, restore its controls and picture on the following frame.
    frame = view!.requestAnimationFrame(cancel)
    onClose()
  }
  motion.onfinish = motion.oncancel = finish
  view.addEventListener('resize', finish, { once: true })
  return { cancel, finish }
}

function animateLightboxOpening(origin: HTMLElement, target: HTMLImageElement) {
  const view = target.ownerDocument.defaultView
  const dialog = target.closest<HTMLElement>('.forge-lightbox')
  const geometry = lightboxOrigin(origin, target)
  if (!view || !dialog || !geometry) return
  const { thumbnail, rect: start, radius: startRadius, duration } = geometry
  const events = new AbortController()
  let placeholder: HTMLImageElement | undefined
  let motion: Animation | undefined
  let done = false
  const originalVisibility = thumbnail?.style.visibility
  function finish() {
    if (done) return
    done = true
    events.abort()
    motion?.cancel()
    placeholder?.remove()
    target.removeAttribute('data-lightbox-pending')
    target.removeAttribute('data-lightbox-morph')
    if (thumbnail && originalVisibility !== undefined) thumbnail.style.visibility = originalVisibility
  }
  function startMotion() {
    if (done || !target.naturalWidth) return
    const end = target.getBoundingClientRect()
    if (!end.width || !end.height) { finish(); return }
    const endRadius = view!.getComputedStyle(target).borderRadius
    target.setAttribute('data-lightbox-morph', '')
    target.removeAttribute('data-lightbox-pending')
    placeholder?.remove()
    // Animate the crop rectangle, keeping the image proportions intact as it
    // moves from the thumbnail's cover crop to the full photograph.
    motion = target.animate([
      { ...framePixels(start), borderRadius: startRadius },
      { ...framePixels(end), borderRadius: endRadius },
    ], { duration, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' })
    motion.onfinish = finish
    motion.oncancel = finish
  }

  dialog.style.animation = 'none'
  if (thumbnail?.complete && thumbnail.naturalWidth) {
    if (!target.complete) {
      // Keep the already loaded preview visible while a separate original downloads.
      placeholder = target.ownerDocument.createElement('img')
      placeholder.alt = ''
      placeholder.setAttribute('aria-hidden', 'true')
      placeholder.setAttribute('data-lightbox-opening-preview', '')
      Object.assign(placeholder.style, framePixels(start), { borderRadius: startRadius, objectPosition: view.getComputedStyle(thumbnail).objectPosition })
      placeholder.src = thumbnail.currentSrc || thumbnail.src
      dialog.appendChild(placeholder)
    }
    thumbnail.style.visibility = 'hidden'
  }
  target.setAttribute('data-lightbox-pending', '')
  const options = { capture: true, signal: events.signal }
  function interrupt(event: Event) {
    if ((event as KeyboardEvent).key === 'Escape' || event.target === dialog) return
    if (event.target instanceof Element && (event.target.closest('[data-lightbox-dismiss]') ||
      (event.type === 'pointerdown' && event.target.matches('.forge-lightbox-stage')))) return
    finish()
  }
  for (const event of ['pointerdown', 'keydown', 'wheel']) dialog.addEventListener(event, interrupt, options)
  view.addEventListener('resize', finish, options)
  target.addEventListener('error', finish, options)
  if (target.complete) {
    if (target.naturalWidth) startMotion()
    else finish()
  } else target.addEventListener('load', startMotion, { once: true, signal: events.signal })
  return finish
}

function LightboxPicture({ src, alt, pictureStyle, originRef, stopEntrance }: {
  src: string; alt: string; pictureStyle: React.CSSProperties; originRef?: RefObject<HTMLElement | null>
  stopEntrance: MutableRefObject<(() => void) | undefined>
}) {
  const picture = useRef<HTMLImageElement>(null)
  // Opening geometry belongs to this image mount. Loading retries and gallery navigation are immediate.
  const entranceOrigin = useRef(originRef)
  useBrowserLayoutEffect(() => {
    const target = picture.current
    const origin = entranceOrigin.current?.current
    if (!target || !origin?.isConnected) return
    stopEntrance.current = animateLightboxOpening(origin, target)
    return () => { stopEntrance.current?.(); stopEntrance.current = undefined }
  }, [])
  useBrowserLayoutEffect(() => {
    if (!originRef) stopEntrance.current?.()
  }, [originRef])
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  if (!src || failed) return (
    <div style={{ display: 'grid', gap: 'var(--spacing-sm)', justifyItems: 'center' }}>
      <span role="status">Image unavailable{alt ? `: ${alt}` : ''}.</span>
      {src && <Button type="button" size="sm" onClick={() => { setAttempt(value => value + 1); setFailed(false) }}>
        Retry image
      </Button>}
    </div>
  )
  return <img ref={picture} key={attempt} src={src} alt={alt} draggable={false} onError={() => setFailed(true)} style={pictureStyle} />
}
// LIGHTBOX NAV BUTTON (Helper)
interface LightboxNavButtonProps {
  onClick: (e: React.MouseEvent) => void
  position: 'left' | 'right'
  tooltip: string
  children: ReactNode
}

function LightboxNavButton({ onClick, position, tooltip, children }: LightboxNavButtonProps) {
  return <div className="forge-lightbox-nav" data-side={position}>
    <Tooltip content={tooltip} position={position === 'left' ? 'right' : 'left'}>
      <Button type="button" size="icon" variant="ghost" data-lightbox-nav={position}
        aria-label={position === 'left' ? 'Previous image' : 'Next image'} onClick={onClick}>
        {children}
      </Button>
    </Tooltip>
  </div>
}

// SINGLE IMAGE WITH LIGHTBOX
export interface ImagePreviewProps {
  lightboxOptions?: LightboxOptions
  src: string
  alt?: string
  width?: number | string
  height?: number | string
  aspectRatio?: string
  rounded?: boolean
  className?: string
  style?: React.CSSProperties
}

export function ImagePreview({
  src,
  alt = '',
  lightboxOptions,
  width = '100%',
  height,
  aspectRatio = '16 / 9',
  rounded = true,
  className,
  style
}: ImagePreviewProps) {
  const openingTile = useRef<HTMLElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <GalleryTile openingTile={openingTile}
        src={src}
        alt={alt}
        aspectRatio={aspectRatio}
        rounded={rounded}
        onClick={() => setIsOpen(true)}
        className={className}
        style={{
          width,
          height,
          ...style
        }}
      />

      {isOpen && (
        <Lightbox
          {...lightboxOptions} originRef={openingTile}
          images={[{ src, alt }]}
          currentIndex={0}
          onClose={() => setIsOpen(false)}
          onNavigate={() => {}}
        />
      )}
    </>
  )
}
