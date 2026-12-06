export function visibleCanvasFrames(element: HTMLElement, draw: FrameRequestCallback): () => void {
  const document = element.ownerDocument
  const window = document.defaultView
  if (!window) return () => {}

  let frame: number | null = null
  let visible = typeof window.IntersectionObserver === 'undefined'

  const sync = () => {
    if (visible && !document.hidden) {
      if (frame === null) frame = window.requestAnimationFrame(tick)
    } else if (frame !== null) {
      window.cancelAnimationFrame(frame)
      frame = null
    }
  }

  const tick = (time: number) => {
    frame = null
    if (!visible || document.hidden) return
    draw(time)
    sync()
  }

  const observer = window.IntersectionObserver
    ? new window.IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })
    : undefined

  observer?.observe(element)
  document.addEventListener('visibilitychange', sync)
  sync()

  return () => {
    observer?.disconnect()
    observer?.takeRecords()
    document.removeEventListener('visibilitychange', sync)
    if (frame !== null) window.cancelAnimationFrame(frame)
  }
}
