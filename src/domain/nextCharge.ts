import { addMonths, chargeDayIn, type MonthKey, monthNumber, monthOf } from './month'
import { isRunningIn } from './periods'
import { termsInMonth } from './terms'
import type { Subscription, Terms } from './types'

const MONTHS_TO_LOOK_AHEAD = 24

const FIRST_DAY_OF_MONTH = 1

export type NextCharge = {
  day: string
  isDayKnown: boolean
  terms: Terms
}

function chargeIn(subscription: Subscription, month: MonthKey): NextCharge | undefined {
  const terms = termsInMonth(subscription, month)
  const { billingDay, renewalMonth } = subscription

  if (!terms || !isRunningIn(subscription, month)) {
    return undefined
  }

  if (terms.cycle === 'yearly') {
    return monthNumber(month) === renewalMonth
      ? { day: chargeDayIn(month, billingDay ?? FIRST_DAY_OF_MONTH), isDayKnown: billingDay !== undefined, terms }
      : undefined
  }

  return billingDay === undefined ? undefined : { day: chargeDayIn(month, billingDay), isDayKnown: true, terms }
}

export function nextChargeOf(subscription: Subscription, today: string) {
  const thisMonth = monthOf(today)

  for (let ahead = 0; ahead <= MONTHS_TO_LOOK_AHEAD; ahead += 1) {
    const charge = chargeIn(subscription, addMonths(thisMonth, ahead))

    if (charge && (charge.isDayKnown ? charge.day >= today : monthOf(charge.day) >= thisMonth)) {
      return charge
    }
  }

  return undefined
}
