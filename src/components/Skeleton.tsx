import { forwardRef, type HTMLAttributes } from 'react'
import { Card } from './Card'
import '../styles/skeleton.css'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: string | number
  height?: string | number
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  animation?: 'pulse' | 'wave' | 'none'
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton({
  width, height, variant = 'text', animation = 'pulse', className, style, ...props
}, ref) {
  return <div aria-hidden="true" {...props} ref={ref} data-slot="skeleton" data-variant={variant}
    className={[animation !== 'none' && 'skeleton-' + animation, className].filter(Boolean).join(' ') || undefined}
    style={{ width: variant === 'circular' ? width ?? height : width, height: variant === 'circular' ? width ?? height : height, ...style }} />
})

// SKELETON TEXT (Multiple lines)
type SkeletonMotionProps = Pick<SkeletonProps, 'animation'>

interface SkeletonTextProps extends SkeletonMotionProps {
  lines?: number
  spacing?: number
  className?: string
  style?: React.CSSProperties
}

export function SkeletonText({ lines = 3, spacing = 8, animation, className, style }: SkeletonTextProps) {
  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: spacing, ...style }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton animation={animation}
          key={i}
          height={14}
          width={i === lines - 1 ? '60%' : '100%'}
        />
      ))}
    </div>
  )
}

// SKELETON CARD
export function SkeletonCard({ animation }: SkeletonMotionProps = {}) {
  return (
    <Card padding="md" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Skeleton animation={animation} variant="circular" width={40} height={40} />
        <div style={{ flex: 1 }}>
          <Skeleton animation={animation} height={14} width="50%" />
          <div style={{ height: 6 }} />
          <Skeleton animation={animation} height={12} width="30%" />
        </div>
      </div>
      <SkeletonText animation={animation} lines={2} />
    </Card>
  )
}

// SKELETON TABLE ROW
interface SkeletonTableProps extends SkeletonMotionProps {
  rows?: number
  columns?: number
}

export function SkeletonTable({ rows = 5, columns = 4, animation }: SkeletonTableProps) {
  return (
    <div style={{
      backgroundColor: 'var(--bg-secondary)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: '1rem',
        padding: '1rem',
        backgroundColor: 'var(--bg-secondary)'
      }}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton animation={animation} key={i} height={12} width="70%" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gap: '1rem',
            padding: '1rem',
            borderTop: '1px solid var(--border-color)'
          }}
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <Skeleton animation={animation} key={colIdx} height={14} width={colIdx === 0 ? '80%' : '60%'} />
          ))}
        </div>
      ))}
    </div>
  )
}

// SKELETON AVATAR GROUP
interface SkeletonAvatarGroupProps extends SkeletonMotionProps {
  count?: number
  size?: number
}

export function SkeletonAvatarGroup({ count = 3, size = 32, animation }: SkeletonAvatarGroupProps) {
  return (
    <div style={{ display: 'flex' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ marginInlineStart: i === 0 ? 0 : -8 }}>
          <Skeleton animation={animation} variant="circular" width={size} height={size} />
        </div>
      ))}
    </div>
  )
}

// SKELETON STAT CARD
export function SkeletonStatCard({ animation }: SkeletonMotionProps = {}) {
  return (
    <Card padding="md" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    }}>
      <Skeleton animation={animation} variant="rounded" width={48} height={48} />
      <div style={{ flex: 1 }}>
        <Skeleton animation={animation} height={24} width="60%" />
        <div style={{ height: 6 }} />
        <Skeleton animation={animation} height={12} width="40%" />
      </div>
    </Card>
  )
}
