import { entryInMonth, type MonthKey, withEntryFromMonth } from './month'
import type { Subscription, Terms } from './types'

const SINGLE_PRICE = 1

class MonthBeforeStartError extends Error {
  constructor(month: MonthKey) {
    super(`a price can't start in ${month}, before the subscription does`)
    this.name = 'MonthBeforeStartError'
  }
}

export const startMonthOf = (subscription: Subscription) => subscription.periods[0].startMonth

export const termsInMonth = (subscription: Subscription, month: MonthKey) => entryInMonth(subscription.terms, month)

export const latestTerms = (subscription: Subscription) => subscription.terms[subscription.terms.length - 1]

export const termsShownIn = (subscription: Subscription, month: MonthKey) =>
  termsInMonth(subscription, month) ?? subscription.terms[0]

const isSamePrice = (terms: Terms, other: Terms | undefined) =>
  other !== undefined &&
  terms.amountInMinorUnits === other.amountInMinorUnits &&
  terms.currency === other.currency &&
  terms.cycle === other.cycle

export function changeTerms(subscription: Subscription, terms: Terms, renewalMonth?: number): Subscription {
  if (terms.fromMonth < startMonthOf(subscription)) {
    throw new MonthBeforeStartError(terms.fromMonth)
  }

  const isUnchanged = isSamePrice(terms, termsInMonth(subscription, terms.fromMonth))

  return {
    ...subscription,
    terms: isUnchanged ? subscription.terms : withEntryFromMonth(subscription.terms, terms),
    renewalMonth: renewalMonth ?? subscription.renewalMonth,
  }
}

export const canRemoveTerms = (subscription: Subscription) => subscription.terms.length > SINGLE_PRICE

const placeOf = (subscription: Subscription, fromMonth: MonthKey) =>
  subscription.terms.findIndex((terms) => terms.fromMonth === fromMonth)

export function termsCoveringAfterRemoval(subscription: Subscription, fromMonth: MonthKey) {
  const place = placeOf(subscription, fromMonth)

  return place === 0 ? subscription.terms[1] : subscription.terms[place - 1]
}

export function removeTerms(subscription: Subscription, fromMonth: MonthKey): Subscription {
  const [first, ...rest] = subscription.terms.filter((terms) => terms.fromMonth !== fromMonth)

  return { ...subscription, terms: [{ ...first, fromMonth: startMonthOf(subscription) }, ...rest] }
}
