import { forwardRef, useContext, type CSSProperties, type ForwardedRef, type ReactNode, type RefAttributes, type ReactElement } from 'react'
import {
  Button as NavigationButton, Calendar as PrimitiveCalendar, CalendarCell, CalendarGrid, CalendarGridBody,
  CalendarGridHeader, CalendarHeading, CalendarHeaderCell, CalendarMonthPicker, CalendarStateContext, CalendarYearPicker,
  type CalendarCellRenderProps, type CalendarProps as NativeCalendarProps, type CalendarSelectionMode,
  type CalendarMonthPickerAria, type DateValue,
} from 'react-aria-components/Calendar'
import { RangeCalendar as PrimitiveRangeCalendar, RangeCalendarStateContext, type RangeCalendarProps as NativeRangeProps } from 'react-aria-components/RangeCalendar'
import { useLocale } from 'react-aria-components/I18nProvider'
import { ChevronLeft16Regular, ChevronRight16Regular } from '@fluentui/react-icons'
import { Button, type ButtonProps } from '../components/Button'
import { CalendarCaptionSelect } from '../components/CalendarCaptionSelect'
import '../styles/aria-calendar.css'

interface CalendarDisplayProps {
  /** Preferred day cell size in pixels or CSS units. Grids adapt to smaller containers. */
  cellSize?: number | string
  buttonVariant?: ButtonProps['variant']
  captionLayout?: 'label' | 'dropdown'
  numberOfMonths?: number
  showWeekNumber?: boolean
  headerFormat?: Intl.DateTimeFormatOptions
  renderCell?: (state: CalendarCellRenderProps & { defaultChildren: ReactNode }) => ReactNode
}
export type CalendarProps<T extends DateValue, M extends CalendarSelectionMode = 'single'> = NativeCalendarProps<T, M> & CalendarDisplayProps
export type RangeCalendarProps<T extends DateValue> = NativeRangeProps<T> & CalendarDisplayProps

function monthCount(value: number | undefined) {
  return value && Number.isSafeInteger(value) && value > 0 ? value : 1
}

function isoWeek(date: Date) {
  const thursday = new Date(date)
  thursday.setUTCDate(thursday.getUTCDate() + (4 - thursday.getUTCDay() + 7) % 7)
  const yearStart = new Date(thursday)
  yearStart.setUTCMonth(0, 1)
  return Math.ceil(((+thursday - +yearStart) / 86400000 + 1) / 7)
}

type GridDate = CalendarCellRenderProps['date']

function MonthGrid({ offset, renderCell, showWeekNumber }: Pick<CalendarDisplayProps, 'renderCell' | 'showWeekNumber'> & { offset: number }) {
  const single = useContext(CalendarStateContext)
  const range = useContext(RangeCalendarStateContext)
  const state = single ?? range
  const { locale } = useLocale()
  if (!state) throw new Error('Render MonthGrid inside a calendar.')
  const cell = (date: GridDate) => <CalendarCell key={date.toString()} date={date} className="forge-aria-calendar-day">
    {renderCell}
  </CalendarCell>
  if (!showWeekNumber) return <CalendarGrid offset={{ months: offset }} weekdayStyle="short">
    <CalendarGridHeader>{day => <CalendarHeaderCell>{day}</CalendarHeaderCell>}</CalendarGridHeader>
    <CalendarGridBody>{cell}</CalendarGridBody>
  </CalendarGrid>

  const start = state.visibleRange.start.add({ months: offset })
  const next = start.add({ months: 1 })
  const weekRows: Array<Array<GridDate | null>> = []
  for (let index = 0; ; index++) {
    const dates = state.getDatesInWeek(index, start)
    const first = dates.find(date => date !== null)
    if (!first || first.compare(next) >= 0) break
    weekRows.push(dates)
  }
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
  return <CalendarGrid offset={{ months: offset }}>
    <thead><tr><th scope="col" abbr="ISO week number">#</th>
      {weekRows[0]?.map((date, index) => <th key={index} scope="col">{date && weekday.format(date.toDate('UTC'))}</th>)}
    </tr></thead>
    <tbody>{weekRows.map((dates, index) => {
      const first = dates.find(date => date !== null)!
      return <tr key={index}>
        <th scope="row">{new Intl.NumberFormat(locale).format(isoWeek(first.toDate('UTC')))}</th>
        {dates.map((date, day) => date ? cell(date) : <td key={day} />)}
      </tr>
    })}</tbody>
  </CalendarGrid>
}

function CalendarPicker({ picker, unit }: { picker: CalendarMonthPickerAria; unit: 'month' | 'year' }) {
  const single = useContext(CalendarStateContext)
  const range = useContext(RangeCalendarStateContext)
  const state = single ?? range
  const { direction } = useLocale()
  return <CalendarCaptionSelect label={picker['aria-label']} disabled={state?.isDisabled} value={Number(picker.value)}
    dir={direction} onChange={picker.onChange} options={picker.items.map(item => {
      const start = item.date.set({ day: 1 })
      const end = start.add({ months: 1 }).subtract({ days: 1 })
      const disabled = unit === 'month' && Boolean((state?.minValue && end.compare(state.minValue) < 0) || (state?.maxValue && start.compare(state.maxValue) > 0))
      return { value: item.id, label: item.formatted, disabled }
    })} />
}

function CalendarView({ numberOfMonths, captionLayout, cellSize, buttonVariant = 'ghost', showWeekNumber, headerFormat, renderCell }: CalendarDisplayProps) {
  const { direction } = useLocale()
  return <div className="forge-aria-calendar" dir={direction === 'rtl' ? 'rtl' : undefined} data-week-numbers={showWeekNumber || undefined}
    style={cellSize === undefined ? undefined : { '--forge-calendar-cell': typeof cellSize === 'number' ? cellSize + 'px' : cellSize } as CSSProperties}>
    <div className="forge-aria-calendar-navigation">
      {(['previous', 'next'] as const).map(slot => <NavigationButton key={slot} slot={slot}
        render={({ children, ...dom }) => <Button {...dom} variant={buttonVariant} size="icon-sm">{children}</Button>}>
        {slot === 'previous' ? <ChevronLeft16Regular aria-hidden="true" /> : <ChevronRight16Regular aria-hidden="true" />}
      </NavigationButton>)}
    </div>
    {Array.from({ length: monthCount(numberOfMonths) }, (_, offset) => <div key={offset} className="forge-aria-calendar-month">
      <div className="forge-aria-calendar-caption">
        {captionLayout === 'dropdown' && offset === 0 ? <>
          <CalendarMonthPicker format={headerFormat?.month}>{picker => <CalendarPicker picker={picker} unit="month" />}</CalendarMonthPicker>
          <CalendarYearPicker format={headerFormat}>{picker => <CalendarPicker picker={picker} unit="year" />}</CalendarYearPicker>
        </> : <CalendarHeading offset={{ months: offset }} format={headerFormat} />}
      </div>
      <MonthGrid offset={offset} showWeekNumber={showWeekNumber} renderCell={renderCell} />
    </div>)}
  </div>
}

function Single<T extends DateValue, M extends CalendarSelectionMode = 'single'>(
  { numberOfMonths, captionLayout, cellSize, buttonVariant, showWeekNumber, headerFormat, renderCell, visibleDuration, children, ...props }: CalendarProps<T, M>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const months = monthCount(numberOfMonths ?? visibleDuration?.months)
  return <PrimitiveCalendar {...props} ref={ref} data-slot="calendar" data-forge-part="aria-calendar" visibleDuration={visibleDuration ?? { months }}>
    {children ?? <CalendarView numberOfMonths={months} {...{ captionLayout, cellSize, buttonVariant, showWeekNumber, headerFormat, renderCell }} />}
  </PrimitiveCalendar>
}

function Range<T extends DateValue>(
  { numberOfMonths, captionLayout, cellSize, buttonVariant, showWeekNumber, headerFormat, renderCell, visibleDuration, children, ...props }: RangeCalendarProps<T>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const months = monthCount(numberOfMonths ?? visibleDuration?.months)
  return <PrimitiveRangeCalendar {...props} ref={ref} data-slot="calendar" data-forge-part="aria-range-calendar" visibleDuration={visibleDuration ?? { months }}>
    {children ?? <CalendarView numberOfMonths={months} {...{ captionLayout, cellSize, buttonVariant, showWeekNumber, headerFormat, renderCell }} />}
  </PrimitiveRangeCalendar>
}

export const Calendar = forwardRef(Single) as <T extends DateValue, M extends CalendarSelectionMode = 'single'>(
  props: CalendarProps<T, M> & RefAttributes<HTMLDivElement>
) => ReactElement
export const RangeCalendar = forwardRef(Range) as <T extends DateValue>(props: RangeCalendarProps<T> & RefAttributes<HTMLDivElement>) => ReactElement
