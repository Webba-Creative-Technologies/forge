import { type RefObject } from 'react'
import { useBrowserLayoutEffect } from '../hooks/useOverlayPosition'

type Direction = 'up' | 'left' | 'right' | 'orbit'
type Side = Exclude<Direction, 'orbit'> | 'down'
type Size = { width: number; height: number }
type Point = { x: number; y: number }
type Bounds = { left: number; top: number; right: number; bottom: number }
const gap = 8
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

function line(side: Side, sizes: Size[], anchor: Size, area: Bounds, alignRight: boolean) {
  let edge = side === 'right' ? anchor.width : side === 'down' ? anchor.height : 0
  return sizes.map(({ width, height }) => {
    if (side === 'up' || side === 'down') {
      const y = side === 'up' ? edge - gap - height : edge + gap
      edge = side === 'up' ? y : y + height
      return { x: clamp(alignRight ? anchor.width - width : 0, area.left, area.right - width), y }
    }
    const x = side === 'left' ? edge - gap - width : edge + gap
    edge = side === 'left' ? x : x + width
    return { x, y: clamp((anchor.height - height) / 2, area.top, area.bottom - height) }
  })
}

// Rectangles separate as soon as either axis has enough clearance.
function separation(delta: Point, a: Size, b: Size) {
  const horizontal = ((a.width + b.width) / 2 + gap) / Math.abs(delta.x)
  const vertical = ((a.height + b.height) / 2 + gap) / Math.abs(delta.y)
  return Math.min(horizontal, vertical)
}

function arc(sizes: Size[], anchor: Size, heading: number, sweep: number): Point[] {
  const full = sweep === 360
  const offsets = sizes.map((_, i) => {
    const angle = heading + (sizes.length === 1 ? 0 : full ? 360 * i / sizes.length : sweep * (i / (sizes.length - 1) - 0.5))
    const radians = angle * Math.PI / 180
    return { x: Math.cos(radians), y: Math.sin(radians) }
  })
  let radius = Math.max(anchor.width, anchor.height) + gap
  for (let i = 0; i < sizes.length; i++) {
    radius = Math.max(radius, separation(offsets[i], anchor, sizes[i]))
    for (let j = 0; j < i; j++) {
      const delta = { x: offsets[i].x - offsets[j].x, y: offsets[i].y - offsets[j].y }
      radius = Math.max(radius, separation(delta, sizes[i], sizes[j]))
    }
  }
  return offsets.map(({ x, y }, i) => ({
    x: (anchor.width - sizes[i].width) / 2 + x * radius,
    y: (anchor.height - sizes[i].height) / 2 + y * radius,
  }))
}

// Pack the pills from the trigger outward. Each previously placed pill excludes
// an interval on the ray where the new pill would overlap it.
function labeledArc(sizes: Size[], anchor: Size, heading: number, sweep: number): Point[] {
  const full = sweep === 360
  const step = sweep / Math.max(1, full ? sizes.length : sizes.length - 1)
  const centers: Point[] = []
  const placed: number[] = []
  const order = sizes.map((_, i) => i)
  if (!full && order.length > 2) order.splice(1, 0, order.pop()!)

  function interval(center: number, extent: number, velocity: number) {
    if (Math.abs(velocity) < 0.00001) return Math.abs(center) < extent ? [-Infinity, Infinity] : [Infinity, Infinity]
    const a = (center - extent) / velocity
    const b = (center + extent) / velocity
    return [Math.min(a, b), Math.max(a, b)]
  }

  for (const i of order) {
    const angle = heading + (sizes.length === 1 ? 0 : step * i - (full ? 0 : sweep / 2))
    const endpoint = !full && (i === 0 || i === sizes.length - 1)
    const adjustments = endpoint || !placed.length ? [0] : [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4, -0.46, 0.46]
    let best = Infinity
    for (const adjustment of adjustments) {
      const radians = (angle + adjustment * step) * Math.PI / 180
      const ray = { x: Math.cos(radians), y: Math.sin(radians) }
      let radius = separation(ray, anchor, sizes[i])
      const blocked = placed.map(j => {
        const x = interval(centers[j].x, (sizes[i].width + sizes[j].width) / 2 + gap, ray.x)
        const y = interval(centers[j].y, (sizes[i].height + sizes[j].height) / 2 + gap, ray.y)
        return [Math.max(x[0], y[0]), Math.min(x[1], y[1])]
      }).sort((a, b) => a[0] - b[0])
      for (const [start, end] of blocked) {
        if (radius > start && radius < end) radius = end
      }
      if (radius < best) {
        best = radius
        centers[i] = { x: radius * ray.x, y: radius * ray.y }
      }
    }
    placed.push(i)
  }
  return centers.map(({ x, y }, i) => ({
    x: x + (anchor.width - sizes[i].width) / 2,
    y: y + (anchor.height - sizes[i].height) / 2,
  }))
}

function place(direction: Direction, sizes: Size[], anchor: Size, area: Bounds, alignRight: boolean, display: string) {
  function fits(points: Point[]) {
    return points.every(({ x, y }, i) => x >= area.left && y >= area.top
      && x + sizes[i].width <= area.right && y + sizes[i].height <= area.bottom)
  }

  if (direction === 'orbit') {
    // Prefer free space towards the center of the clipping area.
    const horizontal = area.right - anchor.width > -area.left ? 0 : 180
    const vertical = area.bottom - anchor.height > -area.top ? 90 : -90
    const diagonal = horizontal === 0 ? vertical / 2 : 180 - vertical / 2
    const headings = [diagonal, vertical, horizontal, diagonal + 90, diagonal - 90, diagonal + 180]
    for (const sweep of [360, 180, 90]) {
      for (const heading of headings) {
        const points = display === 'labeled' ? labeledArc(sizes, anchor, heading, sweep) : arc(sizes, anchor, heading, sweep)
        if (fits(points)) return points
      }
    }
  }

  const sides: Side[] = direction === 'left' ? ['left', 'right', 'up', 'down']
    : direction === 'right' ? ['right', 'left', 'up', 'down'] : ['up', 'down', 'left', 'right']
  for (const side of sides) {
    const points = line(side, sizes, anchor, area, alignRight)
    if (fits(points)) return points
  }
}

function clippingParents(element: HTMLElement) {
  const parents: { node: HTMLElement; x: boolean; y: boolean }[] = []
  let fixed = getComputedStyle(element).position === 'fixed'
  for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
    const style = getComputedStyle(node)
    const paint = /\b(paint|strict|content)\b/.test(style.contain)
    if (fixed) {
      // Ordinary overflow ancestors do not clip a viewport-fixed descendant.
      const containingBlock = paint || /\blayout\b/.test(style.contain) || style.contentVisibility === 'auto'
        || [style.transform, style.translate, style.scale, style.rotate, style.filter, style.perspective, style.backdropFilter]
          .some(value => value && value !== 'none')
        || /\b(transform|translate|scale|rotate|perspective|filter|contain)\b/.test(style.willChange)
      if (!containingBlock) continue
    }
    const x = paint || style.overflowX !== 'visible'
    const y = paint || style.overflowY !== 'visible'
    if (x || y) parents.push({ node, x, y })
    fixed = style.position === 'fixed'
  }
  return parents
}

export function useFloatButtonLayout(
  group: RefObject<HTMLDivElement>, panel: RefObject<HTMLDivElement>, open: boolean,
  direction: Direction, alignRight: boolean, display: string, count: number, inline: boolean,
) {
  useBrowserLayoutEffect(() => {
    const host = group.current
    const menu = panel.current
    if (!host || !menu || !open) return
    const parents = clippingParents(host)
    const items = Array.from(menu.children) as HTMLElement[]
    const observer = new ResizeObserver(update)
    function update() {
      if (!host || !menu) return
      const rect = host.getBoundingClientRect()
      const area = { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight }
      for (const { node, x, y } of parents) {
        const box = node.getBoundingClientRect()
        const left = box.left + node.clientLeft
        const top = box.top + node.clientTop
        if (x) { area.left = Math.max(area.left, left); area.right = Math.min(area.right, left + node.clientWidth) }
        if (y) { area.top = Math.max(area.top, top); area.bottom = Math.min(area.bottom, top + node.clientHeight) }
      }
      area.left += 4 - rect.left
      area.right -= 4 + rect.left
      area.top += 4 - rect.top
      area.bottom -= 4 + rect.top

      // Measure the natural content even after the preceding placement used a scrolling list.
      const sizes = items.map(item => {
        const button = item.querySelector('button')!
        return { width: button.offsetWidth, height: button.offsetHeight }
      })
      const points = place(direction, sizes, rect, area, alignRight, display)
      if (points) {
        const left = Math.min(...points.map(point => point.x))
        const top = Math.min(...points.map(point => point.y))
        const width = Math.max(...points.map((point, i) => point.x + sizes[i].width)) - left
        const height = Math.max(...points.map((point, i) => point.y + sizes[i].height)) - top
        Object.assign(menu.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px', overflow: 'visible', pointerEvents: 'none' })
        items.forEach((item, i) => Object.assign(item.style, {
          position: 'absolute', left: (points[i].x - left) + 'px', top: (points[i].y - top) + 'px',
        }))
      } else {
        const above = -area.top - gap
        const below = area.bottom - rect.height - gap
        const upward = above >= below
        const rowHeight = Math.max(...sizes.map(size => size.height))
        const leftSpace = -area.left - gap
        const rightSpace = area.right - rect.width - gap
        const sideways = Math.max(above, below) < rowHeight && Math.max(leftSpace, rightSpace) >= rowHeight
        const leftward = leftSpace > rightSpace
        const width = sideways ? Math.max(leftSpace, rightSpace)
          : Math.min(Math.max(0, area.right - area.left), Math.max(...sizes.map(s => s.width), rect.width) + 16)
        const height = sideways ? Math.min(rowHeight + 16, Math.max(0, area.bottom - area.top))
          : Math.min(Math.max(0, upward ? above : below), sizes.reduce((n, size) => n + size.height + gap, -gap))
        const x = sideways ? (leftward ? -gap - width : rect.width + gap)
          : clamp(alignRight ? rect.width - width : 0, area.left, area.right - width)
        const y = sideways ? clamp((rect.height - height) / 2, area.top, area.bottom - height)
          : upward ? -gap - height : rect.height + gap
        Object.assign(menu.style, {
          left: x + 'px', top: y + 'px',
          width: width + 'px', height: height + 'px', overflow: 'auto', pointerEvents: 'auto',
          alignItems: !sideways && alignRight && sizes.every(size => size.width <= width - 16) ? 'flex-end' : 'flex-start',
          flexDirection: sideways ? (leftward ? 'row-reverse' : 'row') : upward ? 'column-reverse' : 'column',
        })
        items.forEach(item => Object.assign(item.style, { position: 'relative', left: '0px', top: '0px' }))
      }
    }
    update()
    observer.observe(host)
    parents.forEach(({ node }) => observer.observe(node))
    items.forEach(item => observer.observe(item))
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [group, panel, open, direction, alignRight, display, count, inline])
}
