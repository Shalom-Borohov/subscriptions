import { monthSpreadOf, monthTotal } from './cost'
import type { Spread } from './money'
import { type MonthKey, monthOf } from './month'
import { type NextCharge, nextChargeOf } from './nextCharge'
import { currentStartMonthOf, endMonthOf, isEnded } from './periods'
import { type BarPiece, barPieces, byName } from './shares'
import type { DollarRate, Subscription } from './types'

export const LIST_ORDERS = ['date', 'price'] as const

export type ListOrder = (typeof LIST_ORDERS)[number]

export type HomeEntry = {
  subscription: Subscription
  piece: BarPiece | undefined
  perMonth: Spread
  nextCharge: NextCharge | undefined
  startsIn: MonthKey | undefined
}

export const activeSubscriptions = (subscriptions: readonly Subscription[]) =>
  subscriptions.filter((subscription) => !isEnded(subscription))

const NO_END_MONTH = '9999-12'

const endMonthForOrder = (subscription: Subscription) => endMonthOf(subscription) ?? NO_END_MONTH

const latestEndFirst = (first: Subscription, second: Subscription) =>
  endMonthForOrder(second).localeCompare(endMonthForOrder(first)) || byName(first, second)

export const endedSubscriptions = (subscriptions: readonly Subscription[]) =>
  subscriptions.filter(isEnded).sort(latestEndFirst)

export const homeTotal = (subscriptions: readonly Subscription[], today: string, rates: readonly DollarRate[]) =>
  monthTotal(activeSubscriptions(subscriptions), monthOf(today), rates)

export const homeBar = (subscriptions: readonly Subscription[], today: string, rates: readonly DollarRate[]) =>
  barPieces(activeSubscriptions(subscriptions), monthOf(today), rates)

export function homeEntries(subscriptions: readonly Subscription[], today: string, rates: readonly DollarRate[]) {
  const thisMonth = monthOf(today)
  const active = activeSubscriptions(subscriptions)
  const pieces = homeBar(subscriptions, today, rates)

  return active.map((subscription): HomeEntry => {
    const startMonth = currentStartMonthOf(subscription)
    const startsIn = startMonth > thisMonth ? startMonth : undefined

    return {
      subscription,
      piece: pieces.find(({ subscriptionId }) => subscriptionId === subscription.id),
      perMonth: monthSpreadOf(subscription, startsIn ?? thisMonth, rates),
      nextCharge: nextChargeOf(subscription, today),
      startsIn,
    }
  })
}

const NO_CHARGE_DAY = '9999-12-31'

const chargeDayOf = ({ nextCharge }: HomeEntry) => nextCharge?.day ?? NO_CHARGE_DAY

const byDate = (first: HomeEntry, second: HomeEntry) =>
  chargeDayOf(first).localeCompare(chargeDayOf(second)) || byName(first.subscription, second.subscription)

const byPrice = (first: HomeEntry, second: HomeEntry) =>
  second.perMonth.twelfths - first.perMonth.twelfths || byName(first.subscription, second.subscription)

export const orderedEntries = (entries: readonly HomeEntry[], order: ListOrder) =>
  [...entries].sort(order === 'date' ? byDate : byPrice)
