import { spreadInMonth } from './cost'
import { addMonths, type MonthKey } from './month'
import { isRunningIn } from './periods'
import { termsInMonth } from './terms'
import type { DollarRate, Subscription, Terms } from './types'

type ChangeSize = { size: number }

const NO_CHANGE = 0

export type MonthChange = ChangeSize &
  (
    | { kind: 'added' | 'ended'; subscriptionName: string }
    | { kind: 'priceChanged'; subscriptionName: string; from: Terms; to: Terms }
    | { kind: 'rateChanged'; subscriptionName: undefined; shekelsPerDollar: number }
  )

const changeSize = (subscription: Subscription, rates: readonly DollarRate[], month: MonthKey, previousMonth: MonthKey) =>
  Math.abs(spreadInMonth(subscription, month, rates) - spreadInMonth(subscription, previousMonth, rates))

function subscriptionChange(
  subscription: Subscription,
  rates: readonly DollarRate[],
  month: MonthKey,
  previousMonth: MonthKey,
): MonthChange | undefined {
  const size = changeSize(subscription, rates, month, previousMonth)
  const subscriptionName = subscription.name
  const wasRunning = isRunningIn(subscription, previousMonth)
  const isRunning = isRunningIn(subscription, month)

  if (!wasRunning && isRunning) {
    return { kind: 'added', subscriptionName, size }
  }

  if (wasRunning && !isRunning) {
    return { kind: 'ended', subscriptionName, size }
  }

  const from = termsInMonth(subscription, previousMonth)
  const to = termsInMonth(subscription, month)

  if (isRunning && from && to && from !== to) {
    return { kind: 'priceChanged', subscriptionName, from, to, size }
  }

  return undefined
}

function rateChange(
  subscriptions: readonly Subscription[],
  rates: readonly DollarRate[],
  month: MonthKey,
  previousMonth: MonthKey,
): MonthChange | undefined {
  const newRate = rates.find(({ fromMonth }) => fromMonth === month)

  if (!newRate) {
    return undefined
  }

  const affected = subscriptions.filter((subscription) => {
    const terms = termsInMonth(subscription, month)

    return (
      isRunningIn(subscription, previousMonth) &&
      isRunningIn(subscription, month) &&
      terms === termsInMonth(subscription, previousMonth) &&
      terms?.currency === 'USD'
    )
  })

  const size = affected.reduce((sum, subscription) => sum + changeSize(subscription, rates, month, previousMonth), 0)

  if (size === NO_CHANGE) {
    return undefined
  }

  return { kind: 'rateChanged', subscriptionName: undefined, shekelsPerDollar: newRate.shekelsPerDollar, size }
}

export function changesInMonth(subscriptions: readonly Subscription[], rates: readonly DollarRate[], month: MonthKey) {
  const previousMonth = addMonths(month, -1)

  return [
    ...subscriptions.map((subscription) => subscriptionChange(subscription, rates, month, previousMonth)),
    rateChange(subscriptions, rates, month, previousMonth),
  ]
    .filter((change) => change !== undefined)
    .sort((first, second) => second.size - first.size)
}
