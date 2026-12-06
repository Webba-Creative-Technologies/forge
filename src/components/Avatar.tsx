import { forwardRef, type CSSProperties, type HTMLAttributes, type ImgHTMLAttributes, type ReactNode, useState } from 'react'
import { Person20Regular } from '@fluentui/react-icons'
import { STATUS_COLORS, AVATAR_COLORS, Z_INDEX } from '../constants'
import { composeInteractionBindings, useInteractionState } from '../hooks/useInteractionState'

// AVATAR
export interface AvatarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  name?: string
  src?: string
  size?: 'xs' | 'sm' | 'md' | 'default' | 'lg' | 'xl'
  color?: string
  icon?: ReactNode
  status?: 'online' | 'offline' | 'away' | 'busy'
  onClick?: () => void
  showTooltip?: boolean
}

export const avatarSizes = {
  xs: { width: 24, height: 24, fontSize: '0.625rem', statusSize: 8 },
  sm: { width: 32, height: 32, fontSize: '0.75rem', statusSize: 10 },
  md: { width: 40, height: 40, fontSize: '0.875rem', statusSize: 12 },
  lg: { width: 48, height: 48, fontSize: '1rem', statusSize: 14 },
  xl: { width: 64, height: 64, fontSize: '1.25rem', statusSize: 16 }
}

const groupDiameters = Object.fromEntries(Object.entries(avatarSizes).map(([size, { width }]) =>
  [`--forge-avatar-${size}`, width + 'px'])) as CSSProperties

const statusLabels = {
  online: 'Online',
  offline: 'Offline',
  away: 'Away',
  busy: 'Busy'
}

function getInitials(name: string): string {
  return name
    .trim().split(/\s+/)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function stringToColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar({
  name,
  src,
  size = 'md',
  color,
  icon,
  status,
  onClick,
  showTooltip = true, children, style, onKeyDown, ...dom
}, ref) {
  const { hovered, focused, bind } = useInteractionState()
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = !!src && src !== failedSrc
  const { width, height, fontSize, statusSize } = avatarSizes[size === 'default' ? 'md' : size]
  const bgColor = color || (name ? stringToColor(name) : 'var(--bg-tertiary)')

  const hasTooltipContent = showTooltip && (name || status)

  return (
    <div
      ref={ref}
      {...dom}
      onClick={onClick}
      {...composeInteractionBindings(bind, dom)}
      data-forge-part="avatar"
      data-size={size}
      role={dom.role ?? (onClick ? 'button' : undefined)}
      tabIndex={dom.tabIndex ?? (onClick ? 0 : undefined)}
      aria-label={dom['aria-label'] ?? (name ? `${name}${status ? `, ${status}` : ''}` : undefined)}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (!event.defaultPrevented && onClick && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          onClick()
        }
      }}
      style={{
        position: 'relative',
        width,
        height,
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0,
        fontSize,
        ...style
      }}
    >
      {/* Avatar circle with overflow hidden for image */}
      {children ?? <div
        style={{
          width,
          height,
          borderRadius: 'var(--radius-full)',
          backgroundColor: showImage ? 'transparent' : bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}
      >
        {showImage ? (
          <img
            key={src}
            src={src}
            alt={name || 'Avatar'}
            onLoad={() => setFailedSrc(undefined)}
            onError={() => setFailedSrc(src)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : name ? (
          <span style={{
            color: 'white',
            fontSize,
            fontWeight: 600,
            lineHeight: 1
          }}>
            {getInitials(name)}
          </span>
        ) : icon ? (
          <span style={{ color: 'var(--text-muted)' }}>{icon}</span>
        ) : (
          <Person20Regular style={{ color: 'var(--text-muted)', fontSize }} />
        )}
      </div>}

      {/* Status indicator - outside overflow hidden */}
      {status && (
        <div style={{
          position: 'absolute',
          bottom: -1,
          insetInlineEnd: -1,
          width: statusSize,
          height: statusSize,
          borderRadius: 'var(--radius-full)',
          backgroundColor: STATUS_COLORS[status],
          border: '2px solid var(--bg-primary)',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.1)'
        }} />
      )}

      {/* Tooltip on hover */}
      {(hovered || focused) && hasTooltipContent && (
        <div role="tooltip"
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 'var(--avatar-tooltip-left, 50%)',
            right: 'var(--avatar-tooltip-right, auto)',
            marginBottom: 8,
            zIndex: Z_INDEX.dropdown,
            pointerEvents: 'none',
            transform: 'translateX(var(--avatar-tooltip-shift, -50%))'
          }}
        >
          <div
            style={{
              position: 'relative',
              backgroundColor: 'var(--bg-dropdown)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-popover)',
              padding: '0.5rem 0.75rem',
              whiteSpace: 'nowrap',
              animation: 'var(--forge-motion-animation, fadeIn 0.15s ease-out)'
            }}
          >
            {/* Arrow */}
            <div style={{
              position: 'absolute',
              bottom: -6,
              left: 'var(--avatar-tooltip-arrow-left, 50%)',
              right: 'var(--avatar-tooltip-arrow-right, auto)',
              transform: 'translateX(var(--avatar-tooltip-arrow-shift, -50%))',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid var(--bg-dropdown)'
            }} />

          {name && (
            <div style={{
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: 'var(--text-primary)'
            }}>
              {name}
            </div>
          )}

          {status && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              marginTop: name ? 4 : 0
            }}>
              <div style={{
                width: 6,
                height: 6,
                borderRadius: 'var(--radius-full)',
                backgroundColor: STATUS_COLORS[status]
              }} />
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)'
              }}>
                {statusLabels[status]}
              </span>
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  )
})

export const AvatarImage = forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(function AvatarImage(
  { onLoad, onError, src, srcSet, ...props }, ref
) {
  const [loaded, setLoaded] = useState<string>()
  const source = JSON.stringify([src, srcSet])
  return <img {...props} key={source} ref={ref} src={src} srcSet={srcSet} data-forge-part="avatar-image"
    hidden={!src && !srcSet || loaded !== source}
    onLoad={event => { setLoaded(source); onLoad?.(event) }}
    onError={event => { setLoaded(undefined); onError?.(event) }} />
})

export const AvatarFallback = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AvatarFallback(props, ref) {
  return <span {...props} ref={ref} data-forge-part="avatar-fallback" />
})

export const AvatarBadge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AvatarBadge(props, ref) {
  return <span {...props} ref={ref} data-forge-part="avatar-badge" />
})

export const AvatarGroupCount = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function AvatarGroupCount(props, ref) {
  return <span {...props} ref={ref} data-forge-part="avatar-group-count" />
})

// AVATAR STACK
interface AvatarStackProps {
  users: Array<{ name?: string; src?: string; status?: 'online' | 'offline' | 'away' | 'busy' }>
  max?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
  onClick?: () => void
}

export function AvatarStack({
  users,
  max = 4,
  size = 'sm',
  onClick
}: AvatarStackProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const limit = Math.max(0, Math.trunc(max))
  const visibleUsers = users.slice(0, limit)
  const hiddenUsers = users.slice(limit)
  const remaining = hiddenUsers.length
  const { width, height } = avatarSizes[size]
  const overlap = width * 0.3

  return (
    <div
      data-forge-part="avatar-stack"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative'
      }}
    >
      {visibleUsers.map((user, idx) => (
        <div
          key={idx}
          style={{
            marginInlineStart: idx === 0 ? 0 : -overlap,
            position: 'relative',
            boxShadow: '0 0 0 2px var(--bg-primary)',
            borderRadius: 'var(--radius-full)'
          }}
        >
          <Avatar
            name={user.name}
            src={user.src}
            size={size}
            status={user.status}
          />
        </div>
      ))}
      {remaining > 0 && (
        <div
          data-forge-part="avatar-stack-count"
          style={{ position: 'relative', marginInlineStart: visibleUsers.length ? -overlap : 0 }}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <div
            style={{
              width,
              height,
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--bg-tertiary)',
              boxShadow: '0 0 0 2px var(--bg-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: avatarSizes[size].fontSize,
              fontWeight: 600,
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            className="interactive-icon"
          >
            +{remaining}
          </div>

          {/* Tooltip with hidden users */}
          {showTooltip && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                marginTop: 8,
                zIndex: Z_INDEX.dropdown
              }}
            >
              <div
                style={{
                  position: 'relative',
                  backgroundColor: 'var(--bg-dropdown)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-popover)',
                  padding: '0.5rem',
                  minWidth: 160,
                  animation: 'var(--forge-motion-animation, fadeIn 0.15s ease-out)'
                }}
              >
                {/* Arrow */}
                <div style={{
                  position: 'absolute',
                  top: -6,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '6px solid transparent',
                  borderRight: '6px solid transparent',
                  borderBottom: '6px solid var(--bg-dropdown)'
                }} />

                {hiddenUsers.map((user, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.375rem 0.5rem',
                      borderRadius: 'var(--radius-sm)'
                    }}
                    className="interactive-row"
                  >
                    <Avatar name={user.name} src={user.src} size="xs" showTooltip={false} />
                    <span style={{
                      fontSize: '0.8125rem',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap'
                    }}>
                      {user.name || 'User'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// AVATAR GROUP (with label)
export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  users?: Array<{ name?: string; src?: string }>
  label?: string
  max?: number
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup({ users, label, max = 3, children, style, ...props }, ref) {
  return (
    <div role="group" aria-label={label} {...props} ref={ref} data-forge-part="avatar-group"
      style={{ ...groupDiameters, display: 'flex', alignItems: 'center', ...style }}>
      {children ?? (users && <AvatarStack users={users} max={max} size="xs" />)}
      {label && (
        <span data-forge-part="avatar-group-label" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {label}
        </span>
      )}
    </div>
  )
})

// AVATAR CARD (Full avatar with name and details)
interface AvatarCardProps {
  name: string
  src?: string
  subtitle?: string
  status?: 'online' | 'offline' | 'away' | 'busy'
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  actions?: ReactNode
}

export function AvatarCard({
  name,
  src,
  subtitle,
  status,
  size = 'md',
  onClick,
  actions
}: AvatarCardProps) {
  const { hovered, bind } = useInteractionState({ enabled: !!onClick })

  const sizeConfig = {
    sm: { avatar: 'sm' as const, nameFontSize: '0.8125rem', subtitleFontSize: '0.6875rem', gap: '0.5rem' },
    md: { avatar: 'md' as const, nameFontSize: '0.875rem', subtitleFontSize: '0.75rem', gap: '0.75rem' },
    lg: { avatar: 'lg' as const, nameFontSize: '1rem', subtitleFontSize: '0.8125rem', gap: '0.875rem' }
  }

  const config = sizeConfig[size]

  return (
    <div
      onClick={onClick}
      {...bind}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: config.gap,
        padding: '0.5rem',
        borderRadius: 'var(--radius-md)',
        cursor: onClick ? 'pointer' : 'default',
        backgroundColor: hovered && onClick ? 'var(--bg-tertiary)' : 'transparent',
        transition: 'background-color 0.15s ease'
      }}
    >
      <Avatar
        name={name}
        src={src}
        size={config.avatar}
        status={status}
        showTooltip={false}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: config.nameFontSize,
          fontWeight: 500,
          color: 'var(--text-primary)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {name}
        </div>

        {(subtitle || status) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            marginTop: 2
          }}>
            {status && (
              <>
                <div style={{
                  width: 6,
                  height: 6,
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: STATUS_COLORS[status]
                }} />
                <span style={{
                  fontSize: config.subtitleFontSize,
                  color: 'var(--text-muted)'
                }}>
                  {statusLabels[status]}
                </span>
                {subtitle && (
                  <span style={{
                    fontSize: config.subtitleFontSize,
                    color: 'var(--text-muted)'
                  }}>
                    •
                  </span>
                )}
              </>
            )}
            {subtitle && (
              <span style={{
                fontSize: config.subtitleFontSize,
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>

      {actions && (
        <div style={{ flexShrink: 0 }}>
          {actions}
        </div>
      )}
    </div>
  )
}

// AVATAR LIST (List of avatar cards)
interface AvatarListProps {
  users: Array<{
    name: string
    src?: string
    subtitle?: string
    status?: 'online' | 'offline' | 'away' | 'busy'
  }>
  size?: 'sm' | 'md' | 'lg'
  onUserClick?: (user: AvatarListProps['users'][0], index: number) => void
}

export function AvatarList({ users, size = 'md', onUserClick }: AvatarListProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {users.map((user, idx) => (
        <AvatarCard
          key={idx}
          name={user.name}
          src={user.src}
          subtitle={user.subtitle}
          status={user.status}
          size={size}
          onClick={onUserClick ? () => onUserClick(user, idx) : undefined}
        />
      ))}
    </div>
  )
}
