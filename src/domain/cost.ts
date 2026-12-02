import { addSpreads, MONTHS_IN_YEAR, NO_SPREAD, type Spread } from './money'
import { entryInMonth, type MonthKey } from './month'
import { isRunningIn, runningMonths } from './periods'
import { termsInMonth } from './terms'
import type { DollarRate, Salary, Subscription, Terms } from './types'

const YEARLY_SHARE = 1

const NO_COST = 0

export const rateInMonth = (rates: readonly DollarRate[], month: MonthKey) =>
  (entryInMonth(rates, month) ?? rates[0])?.shekelsPerDollar

export const salaryInMonth = (salaries: readonly Salary[], month: MonthKey) =>
  entryInMonth(salaries, month)?.amountInMinorUnits

export function agorotOf(terms: Terms, rates: readonly DollarRate[], month: MonthKey) {
  if (terms.currency === 'ILS') {
    return terms.amountInMinorUnits
  }

  return Math.round(terms.amountInMinorUnits * (rateInMonth(rates, month) ?? NO_COST))
}

const monthsCovered = (terms: Terms) => (terms.cycle === 'monthly' ? MONTHS_IN_YEAR : YEARLY_SHARE)

export const termsSpread = (terms: Terms, rates: readonly DollarRate[], month: MonthKey): Spread => ({
  twelfths: agorotOf(terms, rates, month) * monthsCovered(terms),
  isApproximate: terms.currency === 'USD',
})

export function monthSpreadOf(subscription: Subscription, month: MonthKey, rates: readonly DollarRate[]): Spread {
  const terms = termsInMonth(subscription, month)

  return terms && isRunningIn(subscription, month) ? termsSpread(terms, rates, month) : NO_SPREAD
}

export const spreadInMonth = (subscription: Subscription, month: MonthKey, rates: readonly DollarRate[]) =>
  monthSpreadOf(subscription, month, rates).twelfths

export const monthTotal = (subscriptions: readonly Subscription[], month: MonthKey, rates: readonly DollarRate[]) =>
  subscriptions.reduce((total, subscription) => addSpreads(total, monthSpreadOf(subscription, month, rates)), NO_SPREAD)

export const costSinceStart = (subscription: Subscription, thisMonth: MonthKey, rates: readonly DollarRate[]) =>
  runningMonths(subscription, thisMonth).reduce(
    (total, month) => addSpreads(total, monthSpreadOf(subscription, month, rates)),
    NO_SPREAD,
  )
