import React, { useState, useEffect, createContext, useContext } from 'react'
import { StackGapContext } from '../components/_stackContext'
import '../styles/grid.css'

// SPACING SYSTEM
export const SPACING = {
  0: '0',
  px: '1px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
  36: '9rem',       // 144px
  40: '10rem',      // 160px
  44: '11rem',      // 176px
  48: '12rem',      // 192px
  52: '13rem',      // 208px
  56: '14rem',      // 224px
  60: '15rem',      // 240px
  64: '16rem',      // 256px
  72: '18rem',      // 288px
  80: '20rem',      // 320px
  96: '24rem',      // 384px
} as const

// Semantic spacing aliases
export const SPACING_SEMANTIC = {
  none: SPACING[0],
  xs: SPACING[1],      // 4px
  sm: SPACING[2],      // 8px
  md: SPACING[4],      // 16px
  lg: SPACING[6],      // 24px
  xl: SPACING[8],      // 32px
  '2xl': SPACING[12],  // 48px
  '3xl': SPACING[16],  // 64px
  '4xl': SPACING[24],  // 96px
} as const

export type SpacingKey = keyof typeof SPACING
export type SpacingSemantic = keyof typeof SPACING_SEMANTIC
export type SpacingValue = SpacingKey | SpacingSemantic | string | number

// Resolve spacing value to CSS
export function resolveSpacing(value: SpacingValue | undefined): string | undefined {
  if (value === undefined || value === null) return undefined

  // Handle semantic values (xs, sm, md, lg, xl, etc.)
  if (typeof value === 'string') {
    const semantic = SPACING_SEMANTIC[value as keyof typeof SPACING_SEMANTIC]
    if (semantic) return semantic
    // Return as-is if it's a CSS value like '10px' or '1rem'
    return value
  }

  // Handle numeric scale values (1, 2, 4, 6, 8, etc.)
  if (typeof value === 'number') {
    const scaled = SPACING[value as keyof typeof SPACING]
    if (scaled) return scaled
    // Fallback to px if not in scale
    return `${value}px`
  }

  return undefined
}

// BREAKPOINTS
export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
} as const

export type Breakpoint = keyof typeof BREAKPOINTS

// Responsive Override (context-based viewport simulation)
// When set, all responsive hooks use this width instead of window.innerWidth.
// Used by preview frames / docs to simulate viewports without resizing the real window.
const ResponsiveOverrideContext = createContext<number | null>(null)

interface ResponsiveOverrideProviderProps {
  width: number | null
  children: React.ReactNode
}

export function ResponsiveOverrideProvider({ width, children }: ResponsiveOverrideProviderProps) {
  return (
    <ResponsiveOverrideContext.Provider value={width}>
      {children}
    </ResponsiveOverrideContext.Provider>
  )
}

export function useResponsiveOverride(): number | null {
  return useContext(ResponsiveOverrideContext)
}

function widthToBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS['2xl']) return '2xl'
  if (width >= BREAKPOINTS.xl) return 'xl'
  if (width >= BREAKPOINTS.lg) return 'lg'
  if (width >= BREAKPOINTS.md) return 'md'
  if (width >= BREAKPOINTS.sm) return 'sm'
  return 'xs'
}

// useMediaQuery
// Parses `(max-width: Npx)` / `(min-width: Npx)` fragments so it can honor the
// override context. Falls back to window.matchMedia when no override is set.
function parseMediaQuery(query: string): { maxWidth?: number; minWidth?: number } {
  const result: { maxWidth?: number; minWidth?: number } = {}
  const maxMatch = query.match(/max-width:\s*(\d+)px/)
  const minMatch = query.match(/min-width:\s*(\d+)px/)
  if (maxMatch) result.maxWidth = parseInt(maxMatch[1], 10)
  if (minMatch) result.minWidth = parseInt(minMatch[1], 10)
  return result
}

function matchesWidth(width: number, parsed: { maxWidth?: number; minWidth?: number }): boolean {
  if (parsed.maxWidth !== undefined && width > parsed.maxWidth) return false
  if (parsed.minWidth !== undefined && width < parsed.minWidth) return false
  return true
}

export function useMediaQuery(query: string): boolean {
  const override = useContext(ResponsiveOverrideContext)

  const [matches, setMatches] = useState(() => {
    if (override !== null) return matchesWidth(override, parseMediaQuery(query))
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (override !== null) {
      setMatches(matchesWidth(override, parseMediaQuery(query)))
      return
    }
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia(query)
    setMatches(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [query, override])

  return matches
}

// useBreakpoint
export function useBreakpoint(): Breakpoint {
  return useLayoutBreakpoint(true)
}

/** Skip viewport observation when a component has only scalar layout props. */
export function useLayoutBreakpoint(enabled: boolean): Breakpoint {
  const override = useContext(ResponsiveOverrideContext)

  const [breakpoint, setBreakpoint] = useState<Breakpoint>(() => {
    if (!enabled) return 'xs'
    if (override !== null) return widthToBreakpoint(override)
    if (typeof window === 'undefined') return 'lg'
    return widthToBreakpoint(window.innerWidth)
  })

  useEffect(() => {
    if (!enabled) return
    if (override !== null) {
      setBreakpoint(widthToBreakpoint(override))
      return
    }
    if (typeof window === 'undefined') return

    const updateBreakpoint = () => setBreakpoint(widthToBreakpoint(window.innerWidth))

    updateBreakpoint()
    window.addEventListener('resize', updateBreakpoint)
    return () => window.removeEventListener('resize', updateBreakpoint)
  }, [enabled, override])

  return breakpoint
}

// useIsMobile / useIsDesktop
export function useIsMobile(): boolean {
  return useMediaQuery(`(max-width: ${BREAKPOINTS.md - 1}px)`)
}

export function useIsTablet(): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`)
}

export function useIsDesktop(): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`)
}

// useWindowSize
export function useWindowSize(): { width: number; height: number } {
  const [size, setSize] = useState({ width: 1024, height: 768 })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const updateSize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }

    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  return size
}

// Responsive Value Helper
export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>

export function useResponsiveValue<T>(value: ResponsiveValue<T>, defaultValue: T): T {
  return resolveResponsiveValue(value, defaultValue, useBreakpoint())
}

export function resolveResponsiveValue<T>(value: ResponsiveValue<T>, defaultValue: T, breakpoint: Breakpoint): T {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return value as T
  }

  const responsiveValue = value as Partial<Record<Breakpoint, T>>
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
  const currentIndex = breakpointOrder.indexOf(breakpoint)

  // Find the closest defined value (mobile-first approach)
  for (let i = currentIndex; i >= 0; i--) {
    const bp = breakpointOrder[i]
    if (responsiveValue[bp] !== undefined) {
      return responsiveValue[bp] as T
    }
  }

  return defaultValue
}

// Show/Hide Components
interface ShowProps {
  children: React.ReactNode
  above?: Breakpoint
  below?: Breakpoint
  at?: Breakpoint | Breakpoint[]
}

export function Show({ children, above, below, at }: ShowProps): React.ReactNode {
  const breakpoint = useBreakpoint()
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
  const currentIndex = breakpointOrder.indexOf(breakpoint)

  let shouldShow = true

  if (above) {
    const aboveIndex = breakpointOrder.indexOf(above)
    shouldShow = shouldShow && currentIndex > aboveIndex
  }

  if (below) {
    const belowIndex = breakpointOrder.indexOf(below)
    shouldShow = shouldShow && currentIndex < belowIndex
  }

  if (at) {
    const atBreakpoints = Array.isArray(at) ? at : [at]
    shouldShow = shouldShow && atBreakpoints.includes(breakpoint)
  }

  return shouldShow ? children : null
}

export function Hide({ children, above, below, at }: ShowProps): React.ReactNode {
  const breakpoint = useBreakpoint()
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
  const currentIndex = breakpointOrder.indexOf(breakpoint)

  let shouldHide = false

  if (above) {
    const aboveIndex = breakpointOrder.indexOf(above)
    shouldHide = shouldHide || currentIndex > aboveIndex
  }

  if (below) {
    const belowIndex = breakpointOrder.indexOf(below)
    shouldHide = shouldHide || currentIndex < belowIndex
  }

  if (at) {
    const atBreakpoints = Array.isArray(at) ? at : [at]
    shouldHide = shouldHide || atBreakpoints.includes(breakpoint)
  }

  return shouldHide ? null : children
}

// Container Component
interface ContainerProps {
  children: React.ReactNode
  maxWidth?: Breakpoint | 'full' | number
  padding?: ResponsiveValue<string | number>
  py?: ResponsiveValue<string | number>
  center?: boolean
  style?: React.CSSProperties
}

export function Container({
  children,
  maxWidth = 'xl',
  padding = '1rem',
  py,
  center = true,
  style
}: ContainerProps): React.ReactNode {
  const resolvedPadding = useResponsiveValue(padding, '1rem')
  const resolvedPaddingY = useResponsiveValue(py, undefined)

  const maxWidthValue = maxWidth === 'full'
    ? '100%'
    : typeof maxWidth === 'number'
      ? maxWidth
      : BREAKPOINTS[maxWidth]

  return (
    <div style={{
      width: '100%',
      boxSizing: 'border-box',
      maxWidth: maxWidthValue,
      marginLeft: center ? 'auto' : undefined,
      marginRight: center ? 'auto' : undefined,
      paddingLeft: resolvedPadding,
      paddingRight: resolvedPadding,
      paddingTop: resolvedPaddingY,
      paddingBottom: resolvedPaddingY,
      ...style
    }}>
      {children}
    </div>
  )
}

// Stack Component (responsive flex)
interface StackProps {
  children: React.ReactNode
  direction?: ResponsiveValue<'row' | 'column'>
  gap?: ResponsiveValue<string | number>
  align?: ResponsiveValue<'start' | 'center' | 'end' | 'stretch'>
  justify?: ResponsiveValue<'start' | 'center' | 'end' | 'between' | 'around'>
  wrap?: boolean
  style?: React.CSSProperties
}

export function Stack({
  children,
  direction = 'column',
  gap = '1rem',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  style
}: StackProps): React.ReactNode {
  const resolvedDirection = useResponsiveValue(direction, 'column')
  const resolvedGap = useResponsiveValue(gap, '1rem')
  const resolvedAlign = useResponsiveValue(align, 'stretch')
  const resolvedJustify = useResponsiveValue(justify, 'start')

  const alignMap = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    stretch: 'stretch'
  }

  const justifyMap = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    between: 'space-between',
    around: 'space-around'
  }

  return (
    <StackGapContext.Provider value={true}>
      <div style={{
        display: 'flex',
        flexDirection: resolvedDirection,
        gap: resolvedGap,
        alignItems: alignMap[resolvedAlign],
        justifyContent: justifyMap[resolvedJustify],
        flexWrap: wrap ? 'wrap' : 'nowrap',
        ...style
      }}>
        {children}
      </div>
    </StackGapContext.Provider>
  )
}

// Grid Component (responsive grid)
type GridItemAlignment = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type GridDistribution = 'start' | 'center' | 'end' | 'stretch' | 'between' | 'around' | 'evenly' | 'space-between' | 'space-around' | 'space-evenly'

export interface GridProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'span' | 'section' | 'ul' | 'ol'
  columns?: ResponsiveValue<number | string>
  rows?: ResponsiveValue<number | string>
  /** CSS grid-template-areas with a quoted string for each row. */
  areas?: ResponsiveValue<string>
  flow?: ResponsiveValue<'row' | 'column' | 'dense' | 'row dense' | 'column dense'>
  align?: ResponsiveValue<GridItemAlignment>
  justifyItems?: ResponsiveValue<GridItemAlignment>
  justify?: ResponsiveValue<GridDistribution>
  alignContent?: ResponsiveValue<GridDistribution>
  display?: ResponsiveValue<'grid' | 'inline-grid' | 'none'>
  gap?: ResponsiveValue<SpacingValue>
  rowGap?: ResponsiveValue<SpacingValue>
  columnGap?: ResponsiveValue<SpacingValue>
}

function gridTracks(value: number | string | undefined) {
  const count = typeof value === 'string' && /^[1-9]\d*$/.test(value.trim()) ? Number(value) : value
  if (typeof count !== 'number') return count
  return 'repeat(' + (Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1) + ', minmax(0, 1fr))'
}

function gridSpacing(value: SpacingValue | undefined) {
  if (typeof value === 'number') {
    // These are the original Grid steps. Other numbers have always meant CSS pixels.
    if ([0, 1, 2, 4, 6, 8, 12].includes(value)) return resolveSpacing(value)
    return value + 'px'
  }
  return stackSpacing(value)
}

function stackSpacing(value: SpacingValue | undefined) {
  if (typeof value === 'number') return value + 'px'
  if (value === 'none') return '0'
  if (value && Object.prototype.hasOwnProperty.call(SPACING_SEMANTIC, value)) {
    return 'var(--spacing-' + value + ', ' + SPACING_SEMANTIC[value as SpacingSemantic] + ')'
  }
  return value
}

function layoutDistribution(value: GridDistribution | undefined) {
  return value === 'between' || value === 'around' || value === 'evenly' ? 'space-' + value : value
}

type LayoutStyle = React.CSSProperties & { '--forge-layout-gap'?: string }

function applyLayoutGap(styles: LayoutStyle, gap: SpacingValue | undefined, base: string | undefined, y: string | undefined, x: string | undefined) {
  // Counts, theme tokens and ordinary lengths stay fully inline, including SSR.
  const simple = typeof gap === 'number' || Object.prototype.hasOwnProperty.call(SPACING_SEMANTIC, gap ?? '')
    || (typeof gap === 'string' && /^[\d.]+(?:[a-z]+|%)?$/i.test(gap))
  if (y === undefined && x === undefined) styles.gap = base
  else if (simple || (y !== undefined && x !== undefined)) styles.gap = (y ?? base) + ' ' + (x ?? base)
  else {
    // A custom property may resolve to two values. Keep its shorthand in the
    // stylesheet and apply the known axis independently.
    styles['--forge-layout-gap'] = base
    if (y !== undefined) styles.rowGap = y
    if (x !== undefined) styles.columnGap = x
  }
}

export const Grid = React.forwardRef<HTMLElement, GridProps>(function Grid({
  as = 'div', children, columns = 1, rows, areas, flow, align, justifyItems, justify,
  alignContent, display = 'grid', gap = 'md', rowGap, columnGap, style, ...props
}, ref) {
  const breakpoint = useBreakpoint()
  function resolve<T>(value: ResponsiveValue<T> | undefined, fallback?: T) {
    return resolveResponsiveValue<T | undefined>(value, fallback, breakpoint)
  }
  const gapValue = resolve(gap, 'md')
  const base = gridSpacing(gapValue)
  const styles: LayoutStyle = {
    display: resolve(display, 'grid'),
    gridTemplateColumns: gridTracks(resolve(columns, 1)),
    gridTemplateRows: gridTracks(resolve(rows)),
    gridTemplateAreas: resolve(areas),
    gridAutoFlow: resolve(flow),
    alignItems: resolve(align),
    justifyItems: resolve(justifyItems),
    justifyContent: layoutDistribution(resolve(justify)),
    alignContent: layoutDistribution(resolve(alignContent)),
    ...style,
  }
  const y = gridSpacing(resolve(rowGap))
  const x = gridSpacing(resolve(columnGap))
  applyLayoutGap(styles, gapValue, base, y, x)
  return React.createElement(as, { ...props, ref, 'data-forge-grid': '', style: styles }, children)
})

// Box Component (base layout primitive)
interface BoxProps {
  children?: React.ReactNode
  // Padding
  p?: SpacingValue
  px?: SpacingValue
  py?: SpacingValue
  pt?: SpacingValue
  pr?: SpacingValue
  pb?: SpacingValue
  pl?: SpacingValue
  // Margin
  m?: SpacingValue
  mx?: SpacingValue
  my?: SpacingValue
  mt?: SpacingValue
  mr?: SpacingValue
  mb?: SpacingValue
  ml?: SpacingValue
  // Sizing
  w?: string | number
  h?: string | number
  minW?: string | number
  maxW?: string | number
  minH?: string | number
  maxH?: string | number
  // Display
  display?: 'block' | 'inline' | 'inline-block' | 'flex' | 'inline-flex' | 'grid' | 'none'
  // Other
  bg?: string
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | number
  border?: boolean | string
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  style?: React.CSSProperties
  as?: keyof JSX.IntrinsicElements
  onClick?: () => void
}

const RADIUS_MAP = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999
}

const SHADOW_MAP = {
  none: 'none',
  sm: '0 1px 2px rgba(0,0,0,0.1)',
  md: '0 4px 6px rgba(0,0,0,0.1)',
  lg: '0 10px 15px rgba(0,0,0,0.1)',
  xl: '0 20px 25px rgba(0,0,0,0.15)'
}

export function Box(props: BoxProps): React.ReactNode {
  return renderBox(props)
}

type NativeBoxProps = Omit<BoxProps, keyof React.HTMLAttributes<HTMLElement>> & React.HTMLAttributes<HTMLElement>

function renderBox({
  children,
  p, px, py, pt, pr, pb, pl,
  m, mx, my, mt, mr, mb, ml,
  w, h, minW, maxW, minH, maxH,
  display,
  bg,
  rounded,
  border,
  shadow,
  className,
  style,
  as = 'div',
  ...attributes
}: NativeBoxProps, native?: { ref: React.Ref<HTMLElement>; 'data-forge-hstack'?: string; 'data-forge-vstack'?: string }): React.ReactNode {
  const boxStyle: React.CSSProperties = {
    // Padding
    padding: resolveSpacing(p),
    paddingLeft: resolveSpacing(pl) || resolveSpacing(px),
    paddingRight: resolveSpacing(pr) || resolveSpacing(px),
    paddingTop: resolveSpacing(pt) || resolveSpacing(py),
    paddingBottom: resolveSpacing(pb) || resolveSpacing(py),
    // Margin
    margin: resolveSpacing(m),
    marginLeft: resolveSpacing(ml) || resolveSpacing(mx),
    marginRight: resolveSpacing(mr) || resolveSpacing(mx),
    marginTop: resolveSpacing(mt) || resolveSpacing(my),
    marginBottom: resolveSpacing(mb) || resolveSpacing(my),
    // Sizing
    width: w,
    height: h,
    minWidth: minW,
    maxWidth: maxW,
    minHeight: minH,
    maxHeight: maxH,
    // Display
    display,
    // Other
    backgroundColor: bg,
    borderRadius: rounded !== undefined
      ? (typeof rounded === 'number' ? rounded : RADIUS_MAP[rounded])
      : undefined,
    border: border === true ? '1px solid var(--border-color)' : border || undefined,
    boxShadow: shadow ? SHADOW_MAP[shadow] : undefined,
    ...style
  }

  // Remove undefined values
  Object.keys(boxStyle).forEach(key => {
    if (boxStyle[key as keyof React.CSSProperties] === undefined) {
      delete boxStyle[key as keyof React.CSSProperties]
    }
  })

  const elementProps = native ? { ...attributes, ...native } : { onClick: attributes.onClick }
  return React.createElement(as, { ...elementProps, style: boxStyle, className }, children)
}

// Flex Component (flexbox primitive)
interface FlexProps extends Omit<BoxProps, 'display'> {
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse'
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse' | boolean
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
  gap?: SpacingValue
  rowGap?: SpacingValue
  colGap?: SpacingValue
  inline?: boolean
}

export function Flex({
  children,
  direction = 'row',
  wrap = 'nowrap',
  align,
  justify,
  gap,
  rowGap,
  colGap,
  inline = false,
  style,
  ...boxProps
}: FlexProps): React.ReactNode {
  const alignMap: Record<string, string> = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    stretch: 'stretch',
    baseline: 'baseline'
  }

  const justifyMap: Record<string, string> = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    between: 'space-between',
    around: 'space-around',
    evenly: 'space-evenly'
  }

  const flexStyle: React.CSSProperties = {
    display: inline ? 'inline-flex' : 'flex',
    flexDirection: direction,
    flexWrap: wrap === true ? 'wrap' : wrap === false ? 'nowrap' : wrap,
    alignItems: align ? alignMap[align] : undefined,
    justifyContent: justify ? justifyMap[justify] : undefined,
    gap: resolveSpacing(gap),
    rowGap: resolveSpacing(rowGap),
    columnGap: resolveSpacing(colGap),
    ...style
  }

  return (
    <Box {...boxProps} style={flexStyle}>
      {children}
    </Box>
  )
}

// Center Component
interface CenterProps extends Omit<FlexProps, 'align' | 'justify'> {
  inline?: boolean
}

export function Center({ children, inline, ...props }: CenterProps): React.ReactNode {
  return (
    <Flex align="center" justify="center" inline={inline} {...props}>
      {children}
    </Flex>
  )
}

// Spacer Component
interface SpacerProps {
  size?: SpacingValue
  axis?: 'horizontal' | 'vertical' | 'both'
  flex?: boolean | number
}

export function Spacer({ size, axis = 'both', flex }: SpacerProps): React.ReactNode {
  const resolvedSize = resolveSpacing(size)

  if (flex !== undefined && flex !== false) {
    return (
      <div style={{ flex: flex === true ? 1 : flex }} />
    )
  }

  return (
    <div
      style={{
        width: axis === 'horizontal' || axis === 'both' ? resolvedSize : undefined,
        height: axis === 'vertical' || axis === 'both' ? resolvedSize : undefined,
        flexShrink: 0
      }}
    />
  )
}

// VStack / HStack shortcuts
type StackWrapping = boolean | 'nowrap' | 'wrap' | 'wrap-reverse'
type StackJustification = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
type StackAlignment = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
export interface HStackProps extends Omit<NativeBoxProps, 'display'> {
  children: React.ReactNode
  /** Named theme spacing, CSS lengths, or a pixel number.
   * @default 'md'
   */
  gap?: ResponsiveValue<SpacingValue>
  rowGap?: ResponsiveValue<SpacingValue>
  columnGap?: ResponsiveValue<SpacingValue>
  /** Cross-axis alignment. Horizontal stacks center children and vertical stacks stretch them by default. */
  align?: ResponsiveValue<StackAlignment>
  justify?: ResponsiveValue<StackJustification>
  wrap?: ResponsiveValue<StackWrapping>
  inline?: boolean
  fullWidth?: boolean
  fullHeight?: boolean
}

export type VStackProps = HStackProps

function useStackElement(direction: 'row' | 'column', {
  children, gap = 'md', rowGap, columnGap, align, justify, wrap, inline, fullWidth, fullHeight, style, ...boxProps
}: HStackProps, ref: React.ForwardedRef<HTMLElement>) {
  const breakpoint = useLayoutBreakpoint([gap, rowGap, columnGap, align, justify, wrap].some(value => typeof value === 'object'))
  function resolve<T>(value: ResponsiveValue<T> | undefined, fallback?: T) {
    return resolveResponsiveValue<T | undefined>(value, fallback, breakpoint)
  }
  const mainAlign = resolve(justify)
  const crossAlign = resolve(align) ?? (direction === 'row' ? 'center' : undefined)
  const wrapping = resolve(wrap)
  const styles: LayoutStyle = {
    display: inline ? 'inline-flex' : 'flex',
    flexDirection: direction,
    alignItems: crossAlign === 'start' || crossAlign === 'end' ? 'flex-' + crossAlign : crossAlign,
    justifyContent: mainAlign === 'start' || mainAlign === 'end' ? 'flex-' + mainAlign : layoutDistribution(mainAlign),
    flexWrap: wrapping === true ? 'wrap' : wrapping === false ? 'nowrap' : wrapping,
    ...(fullWidth && { width: '100%' }),
    ...(fullHeight && { height: '100%' }),
    ...style,
  }
  const spacing = resolve(gap, 'md')
  applyLayoutGap(styles, spacing, stackSpacing(spacing), stackSpacing(resolve(rowGap)), stackSpacing(resolve(columnGap)))
  return (
    <StackGapContext.Provider value={true}>
      {renderBox({ ...boxProps, children, style: styles }, { ref, [direction === 'row' ? 'data-forge-hstack' : 'data-forge-vstack']: '' })}
    </StackGapContext.Provider>
  )
}

export const HStack = React.forwardRef<HTMLElement, HStackProps>(function HStack(props, ref) {
  return useStackElement('row', props, ref)
})

export const VStack = React.forwardRef<HTMLElement, VStackProps>(function VStack(props, ref) {
  return useStackElement('column', props, ref)
})

// AspectRatio Component
export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Frame width divided by height. Non-positive or non-finite values use a square. */
  ratio?: number
  maxW?: string | number
}

export const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio({
  children,
  ratio = 1,
  maxW,
  style,
  ...props
}, ref) {
  return (
    <div
      {...props}
      ref={ref}
      data-slot="aspect-ratio"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: maxW,
        aspectRatio: Number.isFinite(ratio) && ratio > 0 ? ratio : 1,
        ...style
      }}
    >
      <div style={{ position: 'absolute', inset: 0 }}>
        {children}
      </div>
    </div>
  )
})
