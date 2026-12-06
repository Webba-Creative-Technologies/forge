export interface SliderThumbLabels {
  /** One accessible name for each thumb, in value order. */
  thumbLabels?: readonly string[]
}

export function thumbLabel(labels: readonly string[] | undefined, groupLabel: string | undefined, index: number, count: number) {
  if (labels?.[index]) return labels[index]
  if (count === 1) return groupLabel
  return (groupLabel ?? 'Value') + ' ' + (index + 1)
}
