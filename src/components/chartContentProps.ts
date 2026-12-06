import type { HTMLAttributes } from 'react'

const htmlAttributes = new Set(`accessKey autoCapitalize autoFocus className contentEditable contextMenu dir draggable enterKeyHint
hidden id lang nonce slot spellCheck style tabIndex title translate radioGroup role about datatype
inlist prefix property rel resource rev typeof vocab autoCorrect autoSave itemProp itemScope itemType
itemID itemRef results security unselectable inputMode exportparts part inert popover popoverTarget
popoverTargetAction`.split(/\s+/))
const domEvents = new Set(`onCopy onCut onPaste onCompositionEnd onCompositionStart onCompositionUpdate onFocus onBlur onChange
onBeforeInput onInput onReset onSubmit onInvalid onLoad onError onKeyDown onKeyPress onKeyUp onAbort
onCanPlay onCanPlayThrough onDurationChange onEmptied onEncrypted onEnded onLoadedData
onLoadedMetadata onLoadStart onPause onPlay onPlaying onProgress onRateChange onSeeked onSeeking
onStalled onSuspend onTimeUpdate onVolumeChange onWaiting onAuxClick onClick onContextMenu
onDoubleClick onDrag onDragEnd onDragEnter onDragExit onDragLeave onDragOver onDragStart onDrop
onMouseDown onMouseEnter onMouseLeave onMouseMove onMouseOut onMouseOver onMouseUp onSelect
onTouchCancel onTouchEnd onTouchMove onTouchStart onPointerDown onPointerMove onPointerUp
onPointerCancel onPointerEnter onPointerLeave onPointerOver onPointerOut onScroll onWheel
onAnimationStart onAnimationEnd onAnimationIteration onTransitionEnd onScrollEnd onBeforeToggle
onGotPointerCapture onLostPointerCapture onToggle onTransitionRun onTransitionStart onTransitionCancel`.split(/\s+/))

export function isChartDomEvent(key: string) {
  return domEvents.has(key) || (key.endsWith('Capture') && domEvents.has(key.slice(0, -7)))
}

/** Controllers clone custom content with their own props. Only HTML globals, data, ARIA and native events belong on the div. */
export function chartDomProps(props: object, forwardEvents = true): HTMLAttributes<HTMLDivElement> {
  return Object.fromEntries(Object.entries(props).filter(([key, value]) =>
    htmlAttributes.has(key) || key.startsWith('aria-') || key.startsWith('data-') ||
    (forwardEvents && typeof value === 'function' && isChartDomEvent(key))))
}
