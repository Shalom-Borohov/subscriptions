import { monthTotal } from './cost'
import { addSpreads, NO_SPREAD, type Spread } from './money'
import { type MonthChange, changesInMonth } from './monthChanges'
import { earliestOf, type MonthKey, monthsFromNewest, yearOf } from './month'
import { isEnded, isRunningIn } from './periods'
import { startMonthOf } from './terms'
import type { DollarRate, Subscription } from './types'

export type HistoryMonth = {
  month: MonthKey
  total: Spread
  changes: MonthChange[]
  includesEnded: Subscription[]
}

export type HistoryYear = {
  year: number
  total: Spread
  months: HistoryMonth[]
}

function historyMonth(
  subscriptions: readonly Subscription[],
  rates: readonly DollarRate[],
  month: MonthKey,
  thisMonth: MonthKey,
): HistoryMonth {
  return {
    month,
    total: monthTotal(subscriptions, month, rates),
    changes: changesInMonth(subscriptions, rates, month),
    includesEnded:
      month === thisMonth
        ? subscriptions.filter((subscription) => isEnded(subscription) && isRunningIn(subscription, month))
        : [],
  }
}

export function historyYears(
  subscriptions: readonly Subscription[],
  rates: readonly DollarRate[],
  thisMonth: MonthKey,
): HistoryYear[] {
  const firstMonth = earliestOf(subscriptions.map(startMonthOf))

  if (firstMonth === undefined || firstMonth > thisMonth) {
    return []
  }

  const years = new Map<number, HistoryMonth[]>()

  for (const month of monthsFromNewest(thisMonth, firstMonth)) {
    const year = yearOf(month)

    years.set(year, [...(years.get(year) ?? []), historyMonth(subscriptions, rates, month, thisMonth)])
  }

  return [...years].map(([year, months]) => ({
    year,
    months,
    total: months.reduce((sum, { total }) => addSpreads(sum, total), NO_SPREAD),
  }))
}

export const averagePerMonth = ({ total, months }: HistoryYear): Spread => ({
  ...total,
  twelfths: total.twelfths / months.length,
})
