export type MessageScrollerDefaultScrollPosition = 'start' | 'end' | 'last-anchor'
export type MessageScrollerScrollAlign = 'start' | 'center' | 'end' | 'nearest'
export interface MessageScrollerScrollOptions {
  align?: MessageScrollerScrollAlign
  behavior?: ScrollBehavior
  scrollMargin?: number
}
export interface MessageScrollerScrollable { start: boolean; end: boolean }
export interface MessageScrollerVisibilityState { currentAnchorId: string | null; visibleMessageIds: string[] }

export interface ScrollSettings {
  autoScroll: boolean
  reducedMotion: boolean
  defaultScrollPosition: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold: number
  scrollPreviousItemPeek: number
  scrollMargin: number
}

interface Destination { id: string; options: MessageScrollerScrollOptions }

/** One transcript owns its DOM observers, reading position and stable hook snapshots. */
export class TranscriptController {
  private viewport: HTMLElement | null = null
  private content: HTMLElement | null = null
  private resize?: ResizeObserver
  private mutations?: MutationObserver
  private listeners = new Set<() => void>()
  private visibilityListeners = new Set<() => void>()
  private rows: HTMLElement[] = []
  private anchors: HTMLElement[] = []
  private opening = true
  private atEnd = false
  private held: HTMLElement | undefined
  private bookmark?: { row: HTMLElement; offset: number; scrollTop: number }
  private pending?: Destination
  private animationTimer?: ReturnType<typeof setTimeout>
  private edges: MessageScrollerScrollable = {start: false, end: false}
  private visible: MessageScrollerVisibilityState = {currentAnchorId: null, visibleMessageIds: []}
  preserve = true

  constructor(private settings: ScrollSettings) {}

  get awaitingPosition() {
    return this.opening && this.settings.defaultScrollPosition !== 'start'
  }

  configure(settings: ScrollSettings) {
    if (this.settings.defaultScrollPosition !== settings.defaultScrollPosition) this.opening = true
    this.settings = settings
    this.layout()
  }

  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => { this.listeners.delete(notify) }
  }
  subscribeVisibility = (notify: () => void) => {
    this.visibilityListeners.add(notify)
    if (this.viewport) this.measure()
    return () => { this.visibilityListeners.delete(notify) }
  }
  focusViewport = () => this.viewport?.focus({preventScroll: true})
  getEdges = () => this.edges
  getVisible = () => this.visible

  mount(viewport: HTMLElement) {
    this.viewport = viewport
    const stopForSelection = () => {
      const selection = viewport.ownerDocument.getSelection()
      if (selection && !selection.isCollapsed && viewport.contains(selection.anchorNode)) this.userIntent()
    }
    viewport.ownerDocument.addEventListener('selectionchange', stopForSelection)
    this.opening = !this.pending
    this.mutations = new MutationObserver(this.layout)
    this.mutations.observe(viewport, {childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['data-message-id', 'data-scroll-anchor']})
    if (typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver(this.layout)
      this.resize.observe(viewport)
    }
    this.layout()
    return () => {
      viewport.ownerDocument.removeEventListener('selectionchange', stopForSelection)
      this.mutations?.disconnect()
      this.resize?.disconnect()
      this.viewport = this.content = null
      this.rows = []
      this.anchors = []
      this.bookmark = this.held = undefined
      clearTimeout(this.animationTimer)
    }
  }

  private spacer() {
    return this.content?.querySelector<HTMLElement>(':scope > [data-message-scroller-spacer]')
  }
  private reserve(height: number) {
    const spacer = this.spacer()
    if (!spacer) return
    // Cancel the flex gap preceding this artificial row so only the requested space is added.
    const gap = parseFloat(getComputedStyle(this.content!).rowGap) || 0
    spacer.hidden = height <= 0
    spacer.style.marginTop = height > 0 ? -gap + 'px' : ''
    spacer.style.height = Math.max(0, height) + 'px'
  }
  private offset(row: HTMLElement) {
    return row.getBoundingClientRect().top - this.viewport!.getBoundingClientRect().top - this.viewport!.clientTop
  }
  private messageHeight() {
    return this.content!.offsetHeight + this.offset(this.content!) + this.viewport!.scrollTop - (this.spacer()?.offsetHeight ?? 0)
  }
  private releaseSpace() {
    const height = this.spacer()?.offsetHeight
    if (this.held || !height || !this.viewport || this.viewport.hasAttribute('data-autoscrolling')) return
    const visibleBottom = this.viewport.scrollTop + this.viewport.clientHeight
    this.reserve(Math.min(height, Math.ceil(visibleBottom - this.messageHeight())))
  }
  private flag(name: string, value: string | null) {
    const root = this.viewport?.closest('[data-forge-part="message-scroller"]')
    for (const node of [root, this.viewport]) {
      if (value === null) node?.removeAttribute(name)
      else node?.setAttribute(name, value)
    }
  }
  private move(top: number, behavior: ScrollBehavior = 'auto') {
    const view = this.viewport!
    if (this.settings.reducedMotion) behavior = 'instant'
    clearTimeout(this.animationTimer)
    this.flag('data-autoscrolling', '')
    this.animationTimer = setTimeout(() => this.flag('data-autoscrolling', null), behavior === 'smooth' ? 350 : 0)
    view.scrollTo({top, behavior})
    this.measure()
  }
  private place(row: HTMLElement, options: MessageScrollerScrollOptions, peek = 0) {
    const view = this.viewport!
    const margin = (options.scrollMargin ?? this.settings.scrollMargin) + peek
    const offset = this.offset(row)
    const height = row.getBoundingClientRect().height
    const align = options.align ?? 'start'
    let delta = offset - margin
    if (align === 'center') delta = offset - (view.clientHeight - height) / 2
    if (align === 'end' || (align === 'nearest' && delta >= 0)) {
      delta = offset + height - view.clientHeight + margin
      if (align === 'nearest') delta = Math.max(0, delta)
    }
    const top = Math.max(0, view.scrollTop + delta)
    this.reserve(Math.ceil(top + view.clientHeight - this.messageHeight()))
    this.move(top, options.behavior)
  }

  scrollToMessage = (id: string, options: MessageScrollerScrollOptions = {}) => {
    // A parent layout effect can jump to a newly mounted row before MutationObserver fires.
    const mounted = Array.from(this.content?.children ?? [])
    const row = mounted.find((node): node is HTMLElement => node instanceof HTMLElement && node.dataset.messageId === id)
    if (!row && mounted.some(node => !node.hasAttribute('data-message-scroller-spacer'))) return false
    this.opening = false
    this.held = undefined
    this.atEnd = false
    this.pending = row ? undefined : {id, options}
    if (row) this.place(row, options)
    return true
  }
  private jump(end: boolean, options?: MessageScrollerScrollOptions) {
    if (!this.viewport) return false
    this.opening = false
    this.held = this.pending = undefined
    this.atEnd = end
    this.reserve(0)
    this.move(end ? this.viewport.scrollHeight : 0, options?.behavior)
    return true
  }
  scrollToStart = (options?: MessageScrollerScrollOptions) => this.jump(false, options)
  scrollToEnd = (options?: MessageScrollerScrollOptions) => this.jump(true, options)

  private layout = () => {
    const view = this.viewport
    if (!view) return
    const content = view.querySelector<HTMLElement>('[data-forge-part="message-scroller-content"]')
    if (this.content !== content) {
      if (this.content) this.resize?.unobserve(this.content)
      if (content) this.resize?.observe(content)
      this.content = content
    }
    const previous = this.rows
    this.rows = Array.from(content?.children ?? []).filter((row): row is HTMLElement =>
      row instanceof HTMLElement && !row.hasAttribute('data-message-scroller-spacer'))
    const previousLast = previous[previous.length - 1]
    const lastIndex = previousLast ? this.rows.indexOf(previousLast) : -1
    const newlyAppended = lastIndex >= 0 ? this.rows.slice(lastIndex + 1) : []
    const anchored = (row: HTMLElement) => row.dataset.scrollAnchor === 'true'
    this.anchors = this.rows.filter(row => anchored(row) && row.dataset.messageId)
    const turns = (this.opening && this.settings.defaultScrollPosition === 'last-anchor' ? this.rows : newlyAppended).filter(anchored)
    const lastTurn = turns[turns.length - 1]
    if (this.pending && this.rows.some(row => row.dataset.messageId === this.pending!.id)) {
      this.scrollToMessage(this.pending.id, this.pending.options)
    } else if (lastTurn) {
      const turnStart = view.scrollTop + this.offset(lastTurn)
      const available = view.clientHeight - this.settings.scrollMargin - this.settings.scrollPreviousItemPeek
      if (this.opening && this.messageHeight() - turnStart <= available) {
        this.jump(true)
      } else {
        this.opening = this.atEnd = false
        this.held = lastTurn
        this.place(lastTurn, {}, this.settings.scrollPreviousItemPeek)
      }
    } else if (this.opening && this.rows.length) {
      this.jump(this.settings.defaultScrollPosition !== 'start')
    } else if (this.held && this.rows.includes(this.held)) {
      this.place(this.held, {}, this.settings.scrollPreviousItemPeek)
    } else if (this.atEnd && this.settings.autoScroll) {
      this.jump(true)
    } else if (this.preserve && this.bookmark && view.scrollTop === this.bookmark.scrollTop && this.rows.includes(this.bookmark.row)) {
      const shift = this.offset(this.bookmark.row) - this.bookmark.offset
      if (Math.abs(shift) >= 0.5) view.scrollTop += shift
    }
    this.flag('data-pending-scroll', this.awaitingPosition ? '' : null)
    this.releaseSpace()
    this.measure()
  }
  userIntent = () => {
    this.held = undefined
    this.atEnd = false
    this.flag('data-autoscrolling', null)
  }
  scrolled = () => {
    this.releaseSpace()
    this.measure()
    if (!this.viewport?.hasAttribute('data-autoscrolling')) this.atEnd = !this.edges.end
  }
  private measure() {
    const view = this.viewport!
    const start = view.scrollTop > this.settings.scrollEdgeThreshold
    const end = view.scrollHeight - view.clientHeight - view.scrollTop > this.settings.scrollEdgeThreshold
    if (this.edges.start !== start || this.edges.end !== end) {
      this.edges = {start, end}
      this.listeners.forEach(listener => listener())
    }
    this.flag('data-scrollable', [start && 'start', end && 'end'].filter(Boolean).join(' ') || null)
    const viewportTop = view.getBoundingClientRect().top + view.clientTop
    const viewportBottom = viewportTop + view.clientHeight
    // Transcript rows are ordered vertically. Offscreen history needs no per-row scroll measurement.
    const first = firstMatchingIndex(this.rows, row => row.getBoundingClientRect().bottom > viewportTop)
    const row = this.rows[first]
    const firstTop = row?.getBoundingClientRect().top
    this.bookmark = firstTop !== undefined && firstTop < viewportBottom
      ? {row, offset: firstTop - viewportTop, scrollTop: view.scrollTop} : undefined
    if (!this.visibilityListeners.size) return
    const line = viewportTop + this.settings.scrollMargin + this.settings.scrollPreviousItemPeek
    const nextAnchor = firstMatchingIndex(this.anchors, anchor => anchor.getBoundingClientRect().top > line + 0.5)
    const currentAnchorId = this.anchors[nextAnchor - 1]?.dataset.messageId ?? null
    const visibleMessageIds: string[] = []
    for (let i = first; i < this.rows.length; i++) {
      const bounds = this.rows[i].getBoundingClientRect()
      if (bounds.top >= viewportBottom) break
      const id = this.rows[i].dataset.messageId
      if (id && bounds.bottom > line) visibleMessageIds.push(id)
    }
    if (currentAnchorId !== this.visible.currentAnchorId || visibleMessageIds.length !== this.visible.visibleMessageIds.length ||
      visibleMessageIds.some((id, i) => id !== this.visible.visibleMessageIds[i])) {
      this.visible = {currentAnchorId, visibleMessageIds}
      this.visibilityListeners.forEach(listener => listener())
    }
  }
}

function firstMatchingIndex(rows: HTMLElement[], matches: (row: HTMLElement) => boolean) {
  let low = 0
  let high = rows.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (matches(rows[middle])) high = middle
    else low = middle + 1
  }
  return low
}
