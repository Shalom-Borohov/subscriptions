import { minorUnits } from '../../src/domain/money'
import type { Currency, DollarRate, Salary, Subscription, Terms } from '../../src/domain/types'

export const monthlyTerms = (fromMonth: string, amountInMinorUnits: number, currency: Currency = 'ILS'): Terms => ({
  fromMonth,
  amountInMinorUnits,
  currency,
  cycle: 'monthly',
})

export const yearlyTerms = (fromMonth: string, amountInMinorUnits: number, currency: Currency = 'ILS'): Terms => ({
  fromMonth,
  amountInMinorUnits,
  currency,
  cycle: 'yearly',
})

type SubscriptionParts = Partial<Subscription> & { terms: Terms[] }

let builtCount = 0

export function subscription({ terms, ...parts }: SubscriptionParts): Subscription {
  builtCount += 1

  return {
    id: `subscription-${builtCount}`,
    name: 'Netflix',
    terms,
    periods: [{ startMonth: terms[0].fromMonth }],
    ...parts,
  }
}

export const dollarRate = (fromMonth: string, shekelsPerDollar: number): DollarRate => ({ fromMonth, shekelsPerDollar })

export const salary = (fromMonth: string, shekels: number): Salary => ({
  fromMonth,
  amountInMinorUnits: minorUnits(shekels),
})
