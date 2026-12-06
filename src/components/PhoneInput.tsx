import { forwardRef, useState, useRef, useEffect } from 'react'
import { ChevronDown20Regular, Search20Regular } from '@fluentui/react-icons'
import { Z_INDEX } from '../constants'
import { useInteractionState } from '../hooks/useInteractionState'
import { useForwardedElement } from '../hooks/useForwardedElement'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'

// COUNTRY DATA
const COUNTRIES = [
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'BE', name: 'Belgium', dial: '+32', flag: '🇧🇪' },
  { code: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹' },
  { code: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱' },
  { code: 'LU', name: 'Luxembourg', dial: '+352', flag: '🇱🇺' },
  { code: 'MC', name: 'Monaco', dial: '+377', flag: '🇲🇨' },
  { code: 'MA', name: 'Morocco', dial: '+212', flag: '🇲🇦' },
  { code: 'TN', name: 'Tunisia', dial: '+216', flag: '🇹🇳' },
  { code: 'DZ', name: 'Algeria', dial: '+213', flag: '🇩🇿' },
  { code: 'SN', name: 'Senegal', dial: '+221', flag: '🇸🇳' },
  { code: 'CI', name: "Ivory Coast", dial: '+225', flag: '🇨🇮' },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵' },
  { code: 'CN', name: 'China', dial: '+86', flag: '🇨🇳' },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { code: 'BR', name: 'Brazil', dial: '+55', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', dial: '+52', flag: '🇲🇽' },
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { code: 'RU', name: 'Russia', dial: '+7', flag: '🇷🇺' }
]

export type Country = typeof COUNTRIES[number]

// PHONE INPUT
export interface PhoneInputProps {
  value?: string
  defaultValue?: string
  id?: string
  name?: string
  form?: string
  required?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
  onValueChange?: (value: string, country: Country) => void
  defaultCountry?: string
  label?: string
  placeholder?: string
  error?: string
  hint?: string
  disabled?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  style?: React.CSSProperties
}

function formatPhone(input: string, preferred: Country) {
  const compact = input.replace(/[^+\d]/g, '')
  const candidates = compact.startsWith('+') ? COUNTRIES.filter(country => compact.startsWith(country.dial)) : []
  const country = candidates.reduce((best, current) => current.dial.length > best.dial.length ? current : best,
    candidates.find(candidate => candidate.code === preferred.code) ?? candidates[0] ?? preferred)
  const local = (compact.startsWith(country.dial) ? compact.slice(country.dial.length) : compact).replace(/\D/g, '')
  const number = country.code === 'FR' ? (local.slice(0, 10).match(/\d{1,2}/g) ?? []).join(' ') : local
  return { country, number }
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput({
  value,
  defaultValue = '',
  id, name, form, required,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  onValueChange,
  defaultCountry = 'FR',
  label,
  placeholder = '6 12 34 56 78',
  error,
  hint,
  disabled = false,
  size = 'md',
  className,
  style
}, forwardedRef) {
  const [selection, setSelection] = useState(() => formatPhone(value ?? defaultValue,
    COUNTRIES.find(country => country.code === defaultCountry) ?? COUNTRIES[0]))
  const { country: selectedCountry, number: phone } = selection
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { focused, bind } = useInteractionState()
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const countryRef = useRef<HTMLButtonElement>(null)
  const { element: inputRef, attach } = useForwardedElement(forwardedRef)
  const fieldIds = useFieldIds(id)
  const countriesId = `${fieldIds.labelId}-countries`
  const digits = phone.replace(/\D/g, '')
  useNativeReset(inputRef, () => {
    setSelection(formatPhone(value ?? defaultValue, COUNTRIES.find(country => country.code === defaultCountry) ?? COUNTRIES[0]))
    setDropdownOpen(false)
    setSearch('')
  })

  useEffect(() => {
    if (value !== undefined) setSelection(previous => formatPhone(value, previous.country))
  }, [value])

  const sizeConfig = {
    xs: { height: 28, fontSize: '0.75rem',   flagSize: '0.875rem', dialWidth: 34 },
    sm: { height: 32, fontSize: '0.8125rem', flagSize: '1rem',     dialWidth: 38 },
    md: { height: 40, fontSize: '0.875rem',  flagSize: '1.125rem', dialWidth: 42 },
    lg: { height: 48, fontSize: '0.9375rem', flagSize: '1.25rem',  dialWidth: 46 },
    xl: { height: 56, fontSize: '1rem',      flagSize: '1.375rem', dialWidth: 50 }
  }

  const config = sizeConfig[size]

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!dropdownOpen) return
    const frame = requestAnimationFrame(() => searchRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [dropdownOpen])

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = formatPhone(e.target.value, selectedCountry)
    setSelection(next)
    onValueChange?.(next.country.dial + next.number.replace(/\D/g, ''), next.country)
  }

  const handleCountrySelect = (country: Country) => {
    const next = formatPhone(phone, country)
    setSelection(next)
    setDropdownOpen(false)
    setSearch('')
    countryRef.current?.focus({ preventScroll: true })
    onValueChange?.(country.dial + next.number.replace(/\D/g, ''), country)
  }

  const filteredCountries = search
    ? COUNTRIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.dial.includes(search) ||
        c.code.toLowerCase().includes(search.toLowerCase())
      )
    : COUNTRIES

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative', ...style }} onKeyDown={event => {
      if (dropdownOpen && event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setDropdownOpen(false)
        setSearch('')
        countryRef.current?.focus({ preventScroll: true })
      }
    }}>
      {name && <input type="hidden" form={form} name={name} value={digits ? selectedCountry.dial + digits : ''} disabled={disabled} />}
      {label && (
        <label htmlFor={fieldIds.id} style={{
          display: 'block',
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '0.375rem'
        }}>
          {label}
        </label>
      )}

      <div style={{
        display: 'flex',
        alignItems: 'stretch',
        height: config.height,
        border: `1px solid ${error ? 'var(--error-text)' : 'var(--border-color)'}`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: disabled ? 'var(--bg-tertiary)' : 'var(--field-surface, var(--bg-secondary))',
        outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined,
        outlineOffset: 2,
        transition: 'all 0.15s ease',
        overflow: 'visible'
      }}>
        {/* Country Selector */}
        <button
          ref={countryRef}
          type="button"
          onClick={() => !disabled && setDropdownOpen(!dropdownOpen)}
          disabled={disabled}
          aria-label={`Country code: ${selectedCountry.name} (${selectedCountry.dial})`}
          aria-expanded={dropdownOpen}
          aria-haspopup="dialog"
          aria-controls={dropdownOpen ? countriesId : undefined}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.375rem',
            padding: '0 0.625rem',
            border: 'none',
            borderRight: '1px solid var(--border-color)',
            backgroundColor: 'transparent',
            color: 'var(--text-primary)',
            fontSize: config.fontSize,
            cursor: disabled ? 'not-allowed' : 'pointer',
            flexShrink: 0,
            minWidth: 90
          }}
        >
          <span style={{
            color: 'var(--text-secondary)',
            fontSize: config.fontSize,
            fontWeight: 500
          }}>
            {selectedCountry.dial}
          </span>
          <ChevronDown20Regular style={{
            fontSize: 14,
            color: 'var(--text-muted)',
            transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)',
            transition: 'transform 0.15s ease',
            flexShrink: 0
          }} />
        </button>

        {/* Phone Input */}
        <input
          ref={attach}
          id={fieldIds.id}
          form={form}
          type="tel"
          autoComplete="tel-national"
          value={phone}
          onChange={handlePhoneChange}
          {...bind}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={mergeDescriptions(ariaDescribedBy, error ? fieldIds.errorId : hint ? fieldIds.hintId : undefined)}
          aria-invalid={error ? true : ariaInvalid}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            padding: '0 0.75rem',
            border: 'none',
            backgroundColor: 'transparent',
            fontSize: config.fontSize,
            color: 'var(--text-primary)',
            outline: 'none'
          }}
        />
      </div>

      {/* Dropdown */}
      {dropdownOpen && (
        <div id={countriesId} role="dialog" aria-label="Choose a country code" style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: 4,
          backgroundColor: 'var(--bg-dropdown)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-dropdown)',
          zIndex: Z_INDEX.dropdown,
          maxHeight: 320,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Search */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.625rem',
            borderBottom: '1px solid var(--border-subtle)'
          }}>
            <Search20Regular style={{ fontSize: 16, color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              ref={searchRef}
              type="text"
              aria-label="Search country codes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              style={{
                flex: 1,
                padding: 0,
                border: 'none',
                backgroundColor: 'transparent',
                fontSize: '0.8125rem',
                color: 'var(--text-primary)',
                outline: 'none'
              }}
            />
          </div>

          {/* Countries list */}
          <div style={{ overflowY: 'auto', flex: 1 }} className="forge-scrollbar-thin">
            {filteredCountries.map(country => (
              <button
                key={country.code}
                type="button"
                onClick={() => handleCountrySelect(country)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  width: '100%',
                  padding: '0.625rem 0.75rem',
                  border: 'none',
                  backgroundColor: country.code === selectedCountry.code ? 'var(--bg-active)' : 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  lineHeight: 1.4
                }}
                className="interactive-row"
              >
                <span style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center' }}>{country.flag}</span>
                <span style={{ flex: 1, fontWeight: country.code === selectedCountry.code ? 500 : 400, display: 'flex', alignItems: 'center' }}>
                  {country.name}
                </span>
                <span style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.8125rem',
                  fontFamily: 'monospace',
                  minWidth: 42,
                  textAlign: 'right',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end'
                }}>
                  {country.dial}
                </span>
              </button>
            ))}
            {filteredCountries.length === 0 && (
              <div style={{
                padding: '1rem',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.8125rem'
              }}>
                No country found
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <p id={fieldIds.errorId} style={{
          margin: '0.375rem 0 0',
          fontSize: '0.75rem',
          color: 'var(--error-text)'
        }}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={fieldIds.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{hint}</p>
      )}
    </div>
  )
})

// EXPORT COUNTRIES LIST
export { COUNTRIES }
