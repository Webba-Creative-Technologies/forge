export interface TableRow<T> {
  row: T
  key: string
  children: TableRow<T>[]
}

export function buildTableRows<T>(
  data: readonly T[],
  getKey: (row: T) => unknown,
  getSubRows?: (row: T) => readonly T[] | null | undefined,
): TableRow<T>[] {
  const identities: { node: TableRow<T>; rawKey: unknown; fallback: string }[] = []
  const ancestors = new Set<T>()

  function collect(rows: readonly T[], prefix = ''): TableRow<T>[] {
    const siblings: TableRow<T>[] = []
    rows.forEach((row, index) => {
      if (ancestors.has(row)) return
      const path = prefix + index
      const node: TableRow<T> = { row, key: '', children: [] }
      siblings.push(node)
      identities.push({ node, rawKey: getKey(row), fallback: `unkeyed-${path}` })
      const children = getSubRows?.(row)
      if (children?.length) {
        ancestors.add(row)
        node.children = collect(children, `${path}.`)
        ancestors.delete(row)
      }
    })
    return siblings
  }

  const roots = collect(data)
  const reserved = new Set(identities.filter(({ rawKey }) => rawKey != null).map(({ rawKey }) => String(rawKey)))
  const seen = new Set<string>()
  for (const { node, rawKey, fallback } of identities) {
    let key = String(rawKey)
    if (rawKey == null || seen.has(key)) {
      key = fallback
      while (reserved.has(key)) key = `_${key}`
      reserved.add(key)
    }
    seen.add(key)
    node.key = key
  }
  return roots
}

export function filterTableRows<T>(rows: TableRow<T>[], matches: (row: T) => boolean): TableRow<T>[] {
  return rows.flatMap(node => {
    const children = node.children.length ? filterTableRows(node.children, matches) : node.children
    if (!matches(node.row) && !children.length) return []
    return [children === node.children ? node : { ...node, children }]
  })
}

export function sortTableRows<T>(rows: TableRow<T>[], compare: (a: T, b: T) => number): TableRow<T>[] {
  return [...rows].sort((a, b) => compare(a.row, b.row)).map(node =>
    node.children.length ? { ...node, children: sortTableRows(node.children, compare) } : node,
  )
}

export function flattenTableRows<T>(rows: TableRow<T>[], expandedKeys?: ReadonlySet<string>) {
  const visible: (TableRow<T> & { depth: number })[] = []
  function append(nodes: TableRow<T>[], depth: number) {
    for (const node of nodes) {
      visible.push({ ...node, depth })
      if (node.children.length && (!expandedKeys || expandedKeys.has(node.key))) append(node.children, depth + 1)
    }
  }
  append(rows, 0)
  return visible
}
