import { dayDateOf, dayDateToLocal } from '../domain/dayDate'
import { majorUnits, perMonthShekels, perYearShekels, type Spread } from '../domain/money'
import { addMonths, type MonthKey, monthOf } from '../domain/month'
import type { Currency, Terms } from '../domain/types'
import { COMMON_COPY } from './common'

export const LOCALE = 'he-IL'

const MINOR_DIGITS = 2

const NO_MINOR_DIGITS = 0

const MONTHS_BEFORE_YEAR_SHOWS = 11

const ONE_DAY = 1

const FIRST_DAY_OF_MONTH = '-01'

const DAY_AND_MONTH = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' })

const DAY_MONTH_AND_YEAR = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })

const MONTH_AND_YEAR = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' })

const MONTH_NAME = new Intl.DateTimeFormat(LOCALE, { month: 'long' })

export const CURRENCY_SIGNS: Record<Currency, string> = {
  ILS: COMMON_COPY.shekelSign,
  USD: COMMON_COPY.dollarSign,
}

const APPROXIMATE_SIGN = '≈ '

const PERCENT = 100

const PERCENT_SIGN = '%'

const NO_SHARE = 0

const SMALLEST_SHOWN_PERCENT = 1

const numberText = (amount: number, fractionDigits: number) =>
  amount.toLocaleString(LOCALE, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })

export function priceText(amountInMinorUnits: number, currency: Currency) {
  const amount = majorUnits(amountInMinorUnits)

  return `${CURRENCY_SIGNS[currency]}${numberText(amount, Number.isInteger(amount) ? NO_MINOR_DIGITS : MINOR_DIGITS)}`
}

export const termsPriceText = ({ amountInMinorUnits, currency }: Terms) => priceText(amountInMinorUnits, currency)

export const shekelsText = (wholeShekels: number) => `${COMMON_COPY.shekelSign}${numberText(wholeShekels, NO_MINOR_DIGITS)}`

const RATE_MAXIMUM_DIGITS = 4

export const rateText = (shekelsPerDollar: number) =>
  `${COMMON_COPY.shekelSign}${shekelsPerDollar.toLocaleString(LOCALE, {
    minimumFractionDigits: MINOR_DIGITS,
    maximumFractionDigits: RATE_MAXIMUM_DIGITS,
  })}`

export const withApproximate = (amountText: string, isApproximate: boolean) =>
  isApproximate ? `${APPROXIMATE_SIGN}${amountText}` : amountText

export const perMonthText = (spread: Spread) => withApproximate(shekelsText(perMonthShekels(spread)), spread.isApproximate)

export const perYearText = (spread: Spread) => withApproximate(shekelsText(perYearShekels(spread)), spread.isApproximate)

export const spokenAmount = (amountText: string) =>
  amountText.replace(APPROXIMATE_SIGN, `${COMMON_COPY.approximately} `)

export function percentText(share: number) {
  const wholePercent = Math.round(share * PERCENT)
  const shownPercent = share > NO_SHARE ? Math.max(wholePercent, SMALLEST_SHOWN_PERCENT) : wholePercent

  return `${shownPercent}${PERCENT_SIGN}`
}

function tomorrowOf(today: string) {
  const tomorrow = dayDateToLocal(today)

  tomorrow.setDate(tomorrow.getDate() + ONE_DAY)

  return dayDateOf(tomorrow.getTime())
}

const CHARGE_DAY_WORDS = { today: 'היום', tomorrow: 'מחר' } as const

export function chargeDayWords(day: string, today: string) {
  if (day === today) {
    return { isNamedDay: true, text: CHARGE_DAY_WORDS.today }
  }

  if (day === tomorrowOf(today)) {
    return { isNamedDay: true, text: CHARGE_DAY_WORDS.tomorrow }
  }

  const isYearAway = monthOf(day) > addMonths(monthOf(today), MONTHS_BEFORE_YEAR_SHOWS)

  return { isNamedDay: false, text: (isYearAway ? DAY_MONTH_AND_YEAR : DAY_AND_MONTH).format(dayDateToLocal(day)) }
}

export const chargeDayText = (day: string, today: string) => chargeDayWords(day, today).text

const monthToLocal = (month: MonthKey) => dayDateToLocal(`${month}${FIRST_DAY_OF_MONTH}`)

export const monthAndYearText = (month: MonthKey) => MONTH_AND_YEAR.format(monthToLocal(month))

export const monthNameText = (month: MonthKey) => MONTH_NAME.format(monthToLocal(month))
