import { majorUnits } from '../domain/money'
import type { MonthKey } from '../domain/month'
import { parsedRate, priceInMinorUnits } from '../domain/price'
import type { Currency, Cycle, DollarRate, Records, Terms } from '../domain/types'

export type TermsDraft = {
  priceText: string
  currency: Currency
  cycle: Cycle
  renewalMonth: number
  rateText: string
}

const NO_TEXT = ''

const AGOROT_DIGITS = 2

function priceTextOf(amountInMinorUnits: number) {
  const price = majorUnits(amountInMinorUnits)

  return Number.isInteger(price) ? String(price) : price.toFixed(AGOROT_DIGITS)
}

export const draftOfTerms = (terms: Terms, renewalMonth: number): TermsDraft => ({
  priceText: priceTextOf(terms.amountInMinorUnits),
  currency: terms.currency,
  cycle: terms.cycle,
  renewalMonth,
  rateText: NO_TEXT,
})

export const emptyTermsDraft = (renewalMonth: number): TermsDraft => ({
  priceText: NO_TEXT,
  currency: 'ILS',
  cycle: 'monthly',
  renewalMonth,
  rateText: NO_TEXT,
})

export function termsOfDraft(draft: TermsDraft, fromMonth: MonthKey): Terms | undefined {
  const amountInMinorUnits = priceInMinorUnits(draft.priceText)

  return amountInMinorUnits === undefined
    ? undefined
    : { fromMonth, amountInMinorUnits, currency: draft.currency, cycle: draft.cycle }
}

export const hasDollarRate = (records: Records | undefined) => records !== undefined && records.dollarRates.length > 0

export const needsRate = (draft: TermsDraft, hasRate: boolean) => draft.currency === 'USD' && !hasRate

function rateOfDraft(draft: TermsDraft, fromMonth: MonthKey): DollarRate | undefined {
  const shekelsPerDollar = parsedRate(draft.rateText)

  return shekelsPerDollar === undefined ? undefined : { fromMonth, shekelsPerDollar }
}

export const firstRateOfDraft = (draft: TermsDraft, hasRate: boolean, month: MonthKey) =>
  needsRate(draft, hasRate) ? rateOfDraft(draft, month) : undefined

export const renewalMonthOfDraft = (draft: TermsDraft) => (draft.cycle === 'yearly' ? draft.renewalMonth : undefined)

export const isDraftReady = (draft: TermsDraft, hasRate: boolean, fromMonth: MonthKey) =>
  termsOfDraft(draft, fromMonth) !== undefined &&
  (!needsRate(draft, hasRate) || firstRateOfDraft(draft, hasRate, fromMonth) !== undefined)
