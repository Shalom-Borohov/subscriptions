import { MONTHS_IN_YEAR } from './money'

export type MonthKey = string

export const MONTH_OFFSET = 1

const MONTH_KEY_LENGTH = 'YYYY-MM'.length

const KEY_PART_SEPARATOR = '-'

const LAST_DAY_OF_PREVIOUS_MONTH = 0

const TWO_DIGITS = 2

const PADDING_DIGIT = '0'

export const twoDigits = (part: number) => String(part).padStart(TWO_DIGITS, PADDING_DIGIT)

function yearAndMonth(month: MonthKey) {
  const [year, monthInYear] = month.split(KEY_PART_SEPARATOR).map(Number)

  return { year, monthInYear }
}

export const monthKey = (year: number, monthInYear: number) => `${year}${KEY_PART_SEPARATOR}${twoDigits(monthInYear)}`

export const monthOf = (dayDate: string): MonthKey => dayDate.slice(0, MONTH_KEY_LENGTH)

export const monthNumber = (month: MonthKey) => yearAndMonth(month).monthInYear

export const yearOf = (month: MonthKey) => yearAndMonth(month).year

export const laterOf = (first: MonthKey, second: MonthKey) => (first > second ? first : second)

export const earliestOf = (months: readonly (MonthKey | undefined)[]) =>
  months.filter((month) => month !== undefined).sort()[0]

export function addMonths(month: MonthKey, count: number): MonthKey {
  const { year, monthInYear } = yearAndMonth(month)
  const monthIndex = year * MONTHS_IN_YEAR + monthInYear - MONTH_OFFSET + count

  return monthKey(Math.floor(monthIndex / MONTHS_IN_YEAR), (monthIndex % MONTHS_IN_YEAR) + MONTH_OFFSET)
}

export function monthsFromNewest(newest: MonthKey, oldest: MonthKey) {
  const months: MonthKey[] = []

  for (let month = newest; month >= oldest; month = addMonths(month, -1)) {
    months.push(month)
  }

  return months
}

function daysInMonth(month: MonthKey) {
  const { year, monthInYear } = yearAndMonth(month)

  return new Date(year, monthInYear, LAST_DAY_OF_PREVIOUS_MONTH).getDate()
}

export const chargeDayIn = (month: MonthKey, billingDay: number) =>
  `${month}${KEY_PART_SEPARATOR}${twoDigits(Math.min(billingDay, daysInMonth(month)))}`

type FromMonth = { fromMonth: MonthKey }

export const entryInMonth = <Entry extends FromMonth>(entries: readonly Entry[], month: MonthKey) =>
  entries.findLast(({ fromMonth }) => fromMonth <= month)

export const withEntryFromMonth = <Entry extends FromMonth>(entries: readonly Entry[], entry: Entry) =>
  [...entries.filter(({ fromMonth }) => fromMonth !== entry.fromMonth), entry].sort((first, second) =>
    first.fromMonth.localeCompare(second.fromMonth),
  )
