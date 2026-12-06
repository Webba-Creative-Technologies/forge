import { Children, Fragment, cloneElement, isValidElement, type ElementType, type ReactNode } from 'react'

/** Keep declared bars outside the viewport so they stay fixed as content moves. */
export function scrollAreaChildren(children: ReactNode, bar: ElementType) {
  const bars: ReactNode[] = []
  let vertical = false
  function visit(nodes: ReactNode, path: string): ReactNode {
    return Children.map(nodes, (child, index) => {
      if (isValidElement<{orientation?: string; children?: ReactNode}>(child) && child.type === bar) {
        bars.push(cloneElement(child, {key: path + (child.key ?? index)}))
        if (child.props.orientation !== 'horizontal') vertical = true
        return null
      }
      if (isValidElement<{children?: ReactNode}>(child) && child.type === Fragment) {
        return cloneElement(child, {}, visit(child.props.children, path + (child.key ?? index) + '/'))
      }
      return child
    })
  }
  const content = visit(children, '')
  return {content, bars, vertical}
}
