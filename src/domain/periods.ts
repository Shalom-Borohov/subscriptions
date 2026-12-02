import { addMonths, earliestOf, laterOf, type MonthKey, monthNumber, monthsFromNewest } from './month'
import { MONTHS_IN_YEAR } from './money'
import { changeTerms, termsShownIn } from './terms'
import type { Cycle, Period, Subscription, Terms } from './types'

class MonthOutOfRangeError extends Error {
  constructor(month: MonthKey) {
    super(`${month} is outside the months this step allows`)
    this.name = 'MonthOutOfRangeError'
  }
}

const lastPeriodOf = (subscription: Subscription) => subscription.periods[subscription.periods.length - 1]

const earlierPeriodsOf = (subscription: Subscription) => subscription.periods.slice(0, -1)

export const isEnded = (subscription: Subscription) => lastPeriodOf(subscription).endMonth !== undefined

export const endMonthOf = (subscription: Subscription) => lastPeriodOf(subscription).endMonth

export const currentStartMonthOf = (subscription: Subscription) => lastPeriodOf(subscription).startMonth

const periodHas = ({ startMonth, endMonth }: Period, month: MonthKey) =>
  startMonth <= month && (endMonth === undefined || month <= endMonth)

export const isRunningIn = (subscription: Subscription, month: MonthKey) =>
  subscription.periods.some((period) => periodHas(period, month))

export const earliestEndMonth = currentStartMonthOf

function monthBeforeNextRenewal(renewalMonth: number, month: MonthKey) {
  let renewal = addMonths(month, 1)

  while (monthNumber(renewal) !== renewalMonth) {
    renewal = addMonths(renewal, 1)
  }

  return addMonths(renewal, -1)
}

export function defaultEndMonth(subscription: Subscription, thisMonth: MonthKey) {
  const { cycle } = termsShownIn(subscription, thisMonth)
  const { renewalMonth } = subscription

  const lastPaidMonth =
    cycle === 'yearly' && renewalMonth !== undefined ? monthBeforeNextRenewal(renewalMonth, thisMonth) : thisMonth

  return laterOf(lastPaidMonth, earliestEndMonth(subscription))
}

type PastRun = {
  cycle: Cycle
  renewalMonth?: number
  startMonth: MonthKey
}

export function pastEndMonth({ cycle, renewalMonth, startMonth }: PastRun, thisMonth: MonthKey) {
  const yearAgo = addMonths(thisMonth, -MONTHS_IN_YEAR)

  const lastPaidMonth =
    cycle === 'yearly' && renewalMonth !== undefined
      ? monthBeforeNextRenewal(renewalMonth, laterOf(yearAgo, startMonth))
      : addMonths(thisMonth, -1)

  return laterOf(lastPaidMonth, startMonth)
}

export function endSubscription(subscription: Subscription, endMonth: MonthKey): Subscription {
  if (endMonth < earliestEndMonth(subscription)) {
    throw new MonthOutOfRangeError(endMonth)
  }

  return {
    ...subscription,
    periods: [...earlierPeriodsOf(subscription), { ...lastPeriodOf(subscription), endMonth }],
  }
}

export function restartSubscription(subscription: Subscription, terms: Terms, renewalMonth?: number): Subscription {
  const lastPeriod = lastPeriodOf(subscription)
  const month = terms.fromMonth

  if (lastPeriod.endMonth === undefined || month < lastPeriod.startMonth) {
    throw new MonthOutOfRangeError(month)
  }

  const reopened = month <= lastPeriod.endMonth
  const newPeriods = reopened ? [{ startMonth: lastPeriod.startMonth }] : [lastPeriod, { startMonth: month }]

  return changeTerms(
    { ...subscription, periods: [...earlierPeriodsOf(subscription), ...newPeriods] },
    terms,
    renewalMonth,
  )
}

export function latestStartMonth(subscription: Subscription) {
  const [firstPeriod, secondPeriod] = subscription.periods
  const secondTerms = subscription.terms[1]

  return earliestOf([
    secondTerms && addMonths(secondTerms.fromMonth, -1),
    firstPeriod.endMonth,
    secondPeriod && addMonths(secondPeriod.startMonth, -1),
  ])
}

export function moveStart(subscription: Subscription, month: MonthKey): Subscription {
  const latest = latestStartMonth(subscription)

  if (latest !== undefined && month > latest) {
    throw new MonthOutOfRangeError(month)
  }

  const [firstPeriod, ...laterPeriods] = subscription.periods
  const [firstTerms, ...laterTerms] = subscription.terms

  return {
    ...subscription,
    periods: [{ ...firstPeriod, startMonth: month }, ...laterPeriods],
    terms: [{ ...firstTerms, fromMonth: month }, ...laterTerms],
  }
}

export function runningMonths(subscription: Subscription, untilMonth: MonthKey) {
  return subscription.periods
    .filter(({ startMonth }) => startMonth <= untilMonth)
    .flatMap(({ startMonth, endMonth }) =>
      monthsFromNewest(endMonth !== undefined && endMonth < untilMonth ? endMonth : untilMonth, startMonth).reverse(),
    )
}
