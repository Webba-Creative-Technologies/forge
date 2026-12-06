import { createContext, useContext, type ComponentProps, type CSSProperties } from 'react'
import { ChevronDown16Regular, ChevronLeft16Regular, ChevronRight16Regular, ChevronUp16Regular } from '@fluentui/react-icons'
import { DayButton, DayPicker, defaultDateLib, MonthCaption, useDayPicker, type ChevronProps, type DayButtonProps, type DayPickerProps, type DropdownProps, type MonthCaptionProps } from 'react-day-picker'
import { getDateLib as getPersianDateLib, faIR } from 'react-day-picker/persian'
import { Button } from './Button'
import { CalendarCaptionSelect } from './CalendarCaptionSelect'
import type { ButtonVariant } from '../types'
import 'react-day-picker/style.css'
import '../styles/date-calendar.css'

type RetiredDayPickerProps =
  | 'fromDate' | 'fromMonth' | 'fromYear'
  | 'toDate' | 'toMonth' | 'toYear'
  | 'initialFocus' | 'onWeekNumberClick'
  | 'onDayKeyUp' | 'onDayKeyPress'
  | 'onDayPointerEnter' | 'onDayPointerLeave'
  | 'onDayTouchCancel' | 'onDayTouchEnd' | 'onDayTouchMove' | 'onDayTouchStart'

type CurrentDayPickerProps = DayPickerProps extends infer P ? P extends DayPickerProps ? Omit<P, RetiredDayPickerProps> : never : never

export type DateCalendarProps = CurrentDayPickerProps & {
  /** Appearance of the previous and next month buttons. */
  buttonVariant?: ButtonVariant | null
  /** Day-cell edge length in CSS pixels or a CSS length. @default 28 */
  cellSize?: number | string
  /** Use the Persian Solar Hijri calendar with its localized date arithmetic. */
  calendarSystem?: 'gregorian' | 'persian'
}

const DayLocale = createContext<DayPickerProps['locale']>(undefined)
const NavVariant = createContext<ButtonVariant>('ghost')
const CaptionDate = createContext<Date | null>(null)
const arrows = { left: ChevronLeft16Regular, right: ChevronRight16Regular, up: ChevronUp16Regular, down: ChevronDown16Regular }

function Chevron({ orientation = 'left', size = 16, className }: ChevronProps) {
  const Icon = arrows[orientation]
  return <Icon aria-hidden="true" className={className} style={{ width: size, height: size }} />
}

function NavigationButton({ children, ...props }: ComponentProps<'button'>) {
  const variant = useContext(NavVariant)
  return <Button {...props} type="button" variant={variant} size="xs"
    style={{ padding: 0, minWidth: 0, width: 'var(--cell-size)', height: 'var(--cell-size)', ...props.style }}>
    {children}
  </Button>
}

function Caption({ calendarMonth, ...props }: MonthCaptionProps) {
  return <CaptionDate.Provider value={calendarMonth.date}><MonthCaption calendarMonth={calendarMonth} {...props} /></CaptionDate.Provider>
}

function PeriodSelect({ unit, options = [], value, disabled, className, style, 'aria-label': label }: DropdownProps & { unit: 'month' | 'year' }) {
  const date = useContext(CaptionDate)
  const { goToMonth, dayPickerProps } = useDayPicker()
  if (!date) return null
  const lib = dayPickerProps.dateLib
  return <CalendarCaptionSelect label={label} value={Number(value)} options={options} disabled={disabled}
    dir={dayPickerProps.dir === 'rtl' || dayPickerProps.dir === 'ltr' ? dayPickerProps.dir : undefined} className={className} style={style}
    onChange={next => {
      // The caption supplies the first day of this particular displayed month,
      // including its time zone. Persian and custom calendars supply their own arithmetic.
      goToMonth(unit === 'month' ? (lib?.setMonth ?? defaultDateLib.setMonth)(date, next) : (lib?.setYear ?? defaultDateLib.setYear)(date, next))
    }} />
}

function MonthSelect(props: DropdownProps) { return <PeriodSelect {...props} unit="month" /> }
function YearSelect(props: DropdownProps) { return <PeriodSelect {...props} unit="year" /> }

export function CalendarDayButton({ day, modifiers, locale, ...props }: DayButtonProps & { locale?: DayPickerProps['locale'] }) {
  const inheritedLocale = useContext(DayLocale)
  return <DayButton {...props} day={day} modifiers={modifiers}
    data-day={day.date.toLocaleDateString(locale?.code ?? inheritedLocale?.code ?? 'en-CA')}
    data-selected-single={modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle || undefined}
    data-range-start={modifiers.range_start || undefined} data-range-end={modifiers.range_end || undefined}
    data-range-middle={modifiers.range_middle || undefined} />
}

/** Forge's date selection calendar. Accepts React DayPicker's full selection, navigation, localization and component APIs. */
export function DateCalendar({
  buttonVariant = 'ghost', cellSize, calendarSystem = 'gregorian', className, style, components, formatters,
  showOutsideDays = true, captionLayout = 'label', ...props
}: DateCalendarProps) {
  const customCaption = components?.Dropdown || components?.Select || components?.Option || components?.MonthCaption || components?.Chevron
  const persian = calendarSystem === 'persian'
  const persianLocale = persian ? { ...faIR, ...props.locale } : undefined
  const locale = persianLocale ?? props.locale
  // Use one DayPicker provider for both calendars so caption components and
  // the navigation hook always share a context, even with prebundled subpaths.
  const dateLib = persian ? getPersianDateLib({
    locale: persianLocale, weekStartsOn: props.broadcastCalendar ? 1 : props.weekStartsOn,
    firstWeekContainsDate: props.firstWeekContainsDate, timeZone: props.timeZone,
    useAdditionalWeekYearTokens: props.useAdditionalWeekYearTokens, useAdditionalDayOfYearTokens: props.useAdditionalDayOfYearTokens,
    numerals: props.numerals ?? 'arabext', noonSafe: props.noonSafe, overrides: props.dateLib,
  }) : props.dateLib
  const pickerProps = {
    ...props, locale, dateLib, ...(persian && { dir: props.dir ?? 'rtl', numerals: props.numerals ?? 'arabext' as const }),
    showOutsideDays, captionLayout, className: ['forge-date-calendar', className].filter(Boolean).join(' '),
    formatters: {
      formatMonthDropdown: (month: Date, dateLib = defaultDateLib) => dateLib.format(month, 'LLL'),
      ...(persian && { formatWeekdayName: (date: Date, _options: unknown, lib = defaultDateLib) =>
        lib.format(date, locale?.code?.startsWith('fa') ? 'ccccc' : 'cccccc') }), ...formatters,
    },
    style: { ...(cellSize !== undefined && { '--cell-size': typeof cellSize === 'number' ? cellSize + 'px' : cellSize }), ...style } as CSSProperties,
    components: { Chevron, DayButton: CalendarDayButton, PreviousMonthButton: NavigationButton, NextMonthButton: NavigationButton,
      ...(!customCaption && { MonthCaption: Caption, MonthsDropdown: MonthSelect, YearsDropdown: YearSelect }), ...components },
  }
  return <DayLocale.Provider value={locale}><NavVariant.Provider value={buttonVariant ?? 'ghost'}>
    <DayPicker {...pickerProps} />
  </NavVariant.Provider></DayLocale.Provider>
}
