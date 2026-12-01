import { COMMON_COPY } from '../../copy/common'
import {
  chargeDayText,
  monthAndYearText,
  monthNameText,
  perMonthText,
  perYearText,
  termsPriceText,
} from '../../copy/formats'
import { termsSpread } from '../../domain/cost'
import type { HomeEntry, ListOrder } from '../../domain/homeList'
import { monthOf } from '../../domain/month'
import { termsShownIn } from '../../domain/terms'
import type { DollarRate, Terms } from '../../domain/types'
import { HOME_COPY } from './copy'

export type LinePart = { kind: 'words'; text: string } | { kind: 'amount'; text: string; suffix?: string }

type RowParts = {
  line: LinePart[]
  amount: string
}

const words = (text: string): LinePart => ({ kind: 'words', text })

const amountPart = (text: string, suffix?: string): LinePart => ({ kind: 'amount', text, suffix })

function whenText({ startsIn, nextCharge }: HomeEntry, today: string) {
  if (startsIn) {
    return COMMON_COPY.startsIn(monthAndYearText(startsIn))
  }

  if (!nextCharge) {
    return HOME_COPY.noBillingDay
  }

  return nextCharge.isDayKnown ? chargeDayText(nextCharge.day, today) : monthNameText(monthOf(nextCharge.day))
}

function shekelAmountText(terms: Terms, rates: readonly DollarRate[], month: string) {
  if (terms.currency === 'ILS') {
    return termsPriceText(terms)
  }

  const spread = termsSpread(terms, rates, month)

  return terms.cycle === 'yearly' ? perYearText(spread) : perMonthText(spread)
}

export function homeRowParts(
  entry: HomeEntry,
  order: ListOrder,
  today: string,
  rates: readonly DollarRate[],
): RowParts {
  const shownMonth = entry.startsIn ?? monthOf(today)
  const chargeMonth = entry.nextCharge ? monthOf(entry.nextCharge.day) : shownMonth
  const isByDate = order === 'date'
  const terms = isByDate && entry.nextCharge ? entry.nextCharge.terms : termsShownIn(entry.subscription, shownMonth)
  const isYearly = terms.cycle === 'yearly'
  const ownPrice = termsPriceText(terms)
  const dollarPrice = terms.currency === 'USD' ? amountPart(ownPrice) : undefined
  const when = words(whenText(entry, today))

  if (isYearly && !isByDate) {
    const startsIn = entry.startsIn ? [when] : []

    return {
      line: [...startsIn, amountPart(ownPrice, HOME_COPY.perYearOfYearly)],
      amount: perMonthText(entry.perMonth),
    }
  }

  const amountMonth = isByDate ? chargeMonth : shownMonth

  const monthlyFigure = isYearly
    ? amountPart(perMonthText(termsSpread(terms, rates, amountMonth)), HOME_COPY.perMonthOfYearly)
    : undefined

  return {
    line: [when, dollarPrice, monthlyFigure].filter((part) => part !== undefined),
    amount: shekelAmountText(terms, rates, amountMonth),
  }
}
