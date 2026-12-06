import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Cookies20Regular } from '@fluentui/react-icons'
import { Button } from './Button'
import { Checkbox } from './Input'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './Dialog'
import { Z_INDEX } from '../constants'
import '../styles/cookie-consent.css'

const DEFAULT_KEY = 'forge-cookie-consent'
const changeEvent = 'forge:cookie-consent-change'
const settingsEvent = 'forge:cookie-consent-settings'
const categories = ['analytics', 'marketing', 'preferences'] as const
export type CookieCategory = typeof categories[number]
export type ConsentStatus = 'pending' | 'accepted' | 'rejected'
export type CookiePreferences = Record<CookieCategory | 'necessary', boolean>
type Decision = { status: Exclude<ConsentStatus, 'pending'>; preferences: CookiePreferences }

const defaults: CookiePreferences = { necessary: true, analytics: false, marketing: false, preferences: false }
const descriptions: Record<keyof CookiePreferences, [string, string]> = {
  necessary: ['Necessary cookies', 'Keep the site working. These are always on.'],
  analytics: ['Analytics cookies', 'Help us understand how you use the site.'],
  marketing: ['Marketing cookies', 'Used to show you relevant ads.'],
  preferences: ['Preference cookies', 'Remember your choices and preferences.'],
}

export interface CookieConsentProps {
  /** @default 'banner' */
  variant?: 'banner' | 'modal' | 'floating'
  /** @default 'bottom' */
  position?: 'bottom' | 'top' | 'bottom-left' | 'bottom-right'
  /** Embed a banner or floating card within the page. Modals always open a dialog. @default 'viewport' */
  placement?: 'viewport' | 'inline'
  /** @default 'We use cookies' */
  title?: string
  /** @default 'We use necessary cookies to run this site. You can choose which optional cookies to allow.' */
  description?: ReactNode
  /** @default 'Accept all' */
  acceptAllLabel?: string
  /** @default 'Accept selected' */
  acceptSelectedLabel?: string
  /** @default 'Reject all' */
  rejectAllLabel?: string
  /** @default 'Customize' */
  settingsLabel?: string
  /** @default true */
  showSettings?: boolean
  /** @default true */
  showRejectAll?: boolean
  /** Optional cookie categories offered on this site. Necessary cookies are always included. */
  categories?: readonly CookieCategory[]
  /** Store the visitor's decision in localStorage. Turn off for temporary previews. @default true */
  persist?: boolean
  /** Key shared with useCookieConsent. @default 'forge-cookie-consent' */
  storageKey?: string
  onAccept?: (preferences: CookiePreferences) => void
  onReject?: () => void
  /** Called when the visitor edits a draft preference. */
  onChange?: (preferences: CookiePreferences) => void
}

// Retain choices for the current page when browser storage is unavailable.
const memory = new Map<string, string | null>()
function read(key: string) {
  if (memory.has(key)) return memory.get(key) ?? null
  try { return window.localStorage.getItem(key) } catch { return null }
}

function restrict(preferences: CookiePreferences, offered: readonly CookieCategory[]) {
  const result = { ...defaults }
  for (const key of offered) result[key] = preferences[key] === true
  return result
}

function decode(raw: string | null | undefined): Decision | null {
  if (!raw) return null
  try {
    const record = JSON.parse(raw)
    if (record?.status === 'rejected') return { status: 'rejected', preferences: { ...defaults } }
    if (record?.status !== 'accepted' || typeof record.preferences !== 'object' || !record.preferences) return null
    return { status: 'accepted', preferences: restrict(record.preferences, categories) }
  } catch { return null }
}

function write(key: string, decision: Decision | null) {
  if (typeof window === 'undefined') return
  const raw = decision && JSON.stringify({ ...decision, timestamp: Date.now() })
  try {
    if (raw === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, raw)
    memory.delete(key)
  } catch { memory.set(key, raw) }
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: { key, reset: !decision } }))
}

function useStoredDecision(key: string, enabled = true) {
  const subscribe = useCallback((update: () => void) => {
    if (!enabled) return () => {}
    function onLocal(event: Event) {
      if ((event as CustomEvent).detail.key === key) update()
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return
      if (event.storageArea && event.storageArea !== window.localStorage) return
      memory.delete(key)
      update()
    }
    window.addEventListener(changeEvent, onLocal)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(changeEvent, onLocal)
      window.removeEventListener('storage', onStorage)
    }
  }, [enabled, key])
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, () => enabled ? read(key) : null, () => undefined)
  const decision = useMemo(() => decode(raw), [raw])
  return { raw, decision }
}

export function useCookieConsent(storageKey = DEFAULT_KEY) {
  const { decision } = useStoredDecision(storageKey)
  const resetConsent = useCallback(() => write(storageKey, null), [storageKey])
  const openSettings = useCallback(() => {
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(settingsEvent, { detail: { key: storageKey } }))
  }, [storageKey])
  return {
    hasConsent: decision?.status === 'accepted',
    consentStatus: decision?.status ?? 'pending' as ConsentStatus,
    preferences: decision?.preferences,
    isAnalyticsAllowed: decision?.preferences.analytics ?? false,
    isMarketingAllowed: decision?.preferences.marketing ?? false,
    isPreferencesAllowed: decision?.preferences.preferences ?? false,
    resetConsent,
    openSettings,
  }
}

export function CookieConsent(props: CookieConsentProps) {
  const { storageKey = DEFAULT_KEY, persist = true } = props
  const { raw, decision } = useStoredDecision(storageKey, persist)
  if (raw === undefined) return null
  return <ConsentPrompt key={JSON.stringify([storageKey, persist, raw])} {...props} decision={decision} />
}

function ConsentPrompt({
  variant = 'banner', position = 'bottom', placement = 'viewport', storageKey = DEFAULT_KEY,
  title = 'We use cookies', description = 'We use necessary cookies to run this site. You can choose which optional cookies to allow.',
  acceptAllLabel = 'Accept all', acceptSelectedLabel = 'Accept selected', rejectAllLabel = 'Reject all',
  settingsLabel = 'Customize', showSettings = true, showRejectAll = true, persist = true,
  categories: offered = categories, onAccept, onReject, onChange, decision,
}: CookieConsentProps & { decision: Decision | null }) {
  const [visible, setVisible] = useState(!decision)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(decision?.preferences ?? defaults)
  const heading = useId()
  const details = useId()
  const region = useRef<HTMLElement>(null)
  const customize = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const expanded = showSettings && (editing || variant === 'modal')
  useEffect(() => {
    if (!persist) return
    const open = (event: Event) => {
      if ((event as CustomEvent).detail.key !== storageKey) return
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setDraft(decision?.preferences ?? defaults)
      setEditing(true)
      setVisible(true)
    }
    const reset = (event: Event) => {
      const detail = (event as CustomEvent).detail
      if (detail.key !== storageKey || !detail.reset) return
      setDraft(defaults)
      setEditing(false)
      setVisible(true)
    }
    window.addEventListener(settingsEvent, open)
    window.addEventListener(changeEvent, reset)
    return () => {
      window.removeEventListener(settingsEvent, open)
      window.removeEventListener(changeEvent, reset)
    }
  }, [decision, persist, storageKey])
  useEffect(() => {
    if (!visible || !editing) return
    const target = region.current?.querySelector<HTMLInputElement>('input[type=checkbox]:not(:disabled)') ?? region.current
    target?.focus({ preventScroll: true })
  }, [visible, editing])
  function close() {
    setVisible(false)
    if (opener.current?.isConnected && variant !== 'modal') opener.current.focus({ preventScroll: true })
  }
  function cancelEdit() {
    if (decision) { close(); return }
    setDraft(defaults)
    setEditing(false)
    customize.current?.focus({ preventScroll: true })
  }
  function commit(status: Decision['status']) {
    const preferences = status === 'rejected' ? { ...defaults } : restrict(expanded ? draft : {
      necessary: true, analytics: true, marketing: true, preferences: true,
    }, offered)
    close()
    if (persist) write(storageKey, { status, preferences })
    if (status === 'accepted') onAccept?.(preferences)
    else onReject?.()
  }
  if (!visible) return null
  const panel = expanded && (
    <div id={details} className="forge-cookie-options">
      {(['necessary', ...categories.filter(key => offered.includes(key))] as const).map(key => (
        <Checkbox key={key} label={descriptions[key][0]} hint={descriptions[key][1]} disabled={key === 'necessary'}
          checked={draft[key]} onCheckedChange={checked => {
            const next = restrict({ ...draft, [key]: checked }, offered)
            setDraft(next)
            onChange?.(next)
          }} />
      ))}
    </div>
  )
  const actions = [
    showRejectAll && <Button key="reject" type="button" size="sm" variant="secondary" onClick={() => commit('rejected')}>{rejectAllLabel}</Button>,
    <Button key="accept" type="button" size="sm" variant={showRejectAll ? 'secondary' : 'primary'} onClick={() => commit('accepted')}>{expanded ? acceptSelectedLabel : acceptAllLabel}</Button>,
  ]
  if (variant === 'modal') return (
    <Dialog open onOpenChange={next => { if (!next) close() }}>
      <DialogContent size="md" aria-describedby={heading}>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <DialogBody>
          <div id={heading} className="forge-cookie-description">{description}</div>
          {panel}
        </DialogBody>
        <DialogFooter>{actions}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
  return (
    <section ref={region} tabIndex={-1} aria-labelledby={heading} className="forge-cookie-consent"
      onKeyDown={event => {
        if (event.key === 'Escape' && editing) {
          event.stopPropagation()
          cancelEdit()
        }
      }}
      data-variant={variant} data-position={position} data-placement={placement}
      style={{ zIndex: placement === 'viewport' ? Z_INDEX.cookieConsent : undefined }}>
      <div className="forge-cookie-copy">
        <h2 id={heading}><Cookies20Regular aria-hidden="true" />{title}</h2>
        <div className="forge-cookie-description">{description}</div>
      </div>
      {panel}
      <div className="forge-cookie-actions">
        {showSettings && <Button ref={customize} type="button" size="sm" variant="secondary" aria-expanded={expanded} aria-controls={expanded ? details : undefined}
          onClick={() => {
            if (editing) cancelEdit()
            else setEditing(true)
          }}>{expanded ? 'Cancel' : settingsLabel}</Button>}
        {actions}
      </div>
    </section>
  )
}
