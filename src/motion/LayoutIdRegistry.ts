interface LayoutIdEntry {
  rect: DOMRect
  element: HTMLElement
  retired: boolean
}

class LayoutIdRegistryClass {
  private entries = new Map<string, LayoutIdEntry>()

  register(id: string, element: HTMLElement) {
    const entry: LayoutIdEntry = {
      rect: element.getBoundingClientRect(),
      element,
      retired: false
    }
    this.entries.set(id, entry)
    return entry
  }

  snapshot(id: string): LayoutIdEntry | undefined {
    const entry = this.entries.get(id)
    if (entry && !entry.retired && entry.element.isConnected) {
      return { ...entry, rect: entry.element.getBoundingClientRect() }
    }
    return entry
  }

  release(id: string, entry: LayoutIdEntry) {
    if (this.entries.get(id) !== entry) return
    if (entry.element.isConnected) entry.rect = entry.element.getBoundingClientRect()
    entry.retired = true
    setTimeout(() => {
      if (this.entries.get(id) === entry) this.entries.delete(id)
    }, 100)
  }
}

export const layoutIdRegistry = new LayoutIdRegistryClass()
