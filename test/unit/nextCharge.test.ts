import { describe, expect, it } from 'vitest'
import { nextChargeOf } from '../../src/domain/nextCharge'
import { changeTerms } from '../../src/domain/terms'
import { monthlyTerms, subscription, yearlyTerms } from '../helpers/records'

describe('the next charge of a monthly subscription', () => {
  const gym = subscription({ terms: [monthlyTerms('2025-01', 21900)], billingDay: 1 })

  it('is today when today is the billing day', () => {
    expect(nextChargeOf(gym, '2026-12-01')?.day).toBe('2026-12-01')
  })

  it('moves to next month once the day has passed, across the new year', () => {
    expect(nextChargeOf(gym, '2026-12-02')?.day).toBe('2027-01-01')
  })

  it('falls on the last day of a shorter month', () => {
    const lastDay = subscription({ terms: [monthlyTerms('2025-01', 2390)], billingDay: 31 })

    expect(nextChargeOf(lastDay, '2026-11-15')?.day).toBe('2026-11-30')
    expect(nextChargeOf(lastDay, '2027-02-01')?.day).toBe('2027-02-28')
  })

  it('carries the price that applies on that day, even when a later price has started', () => {
    const rising = changeTerms(
      subscription({ terms: [monthlyTerms('2024-03', 4690)], billingDay: 3 }),
      monthlyTerms('2026-12', 5490),
    )

    expect(nextChargeOf(rising, '2026-11-30')?.terms.amountInMinorUnits).toBe(5490)
    expect(nextChargeOf(rising, '2026-11-02')?.terms.amountInMinorUnits).toBe(4690)
  })

  it('waits for the start month of one that has not started', () => {
    const future = subscription({ terms: [monthlyTerms('2027-02', 2990)], billingDay: 10 })

    expect(nextChargeOf(future, '2026-11-30')?.day).toBe('2027-02-10')
  })

  it('is unknown without a billing day', () => {
    expect(nextChargeOf(subscription({ terms: [monthlyTerms('2025-01', 2390)] }), '2026-11-30')).toBeUndefined()
  })
})

describe('the next charge of a yearly subscription', () => {
  const insurance = subscription({ terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3, billingDay: 14 })

  it('is the renewal day of next year once this year has passed', () => {
    expect(nextChargeOf(insurance, '2026-11-30')?.day).toBe('2027-03-14')
  })

  it('is this year when the renewal day is still ahead', () => {
    expect(nextChargeOf(insurance, '2027-03-14')?.day).toBe('2027-03-14')
  })

  it('carries the yearly price', () => {
    expect(nextChargeOf(insurance, '2026-11-30')?.terms.amountInMinorUnits).toBe(94800)
  })

  it('sits on the first of the renewal month without a billing day, with the day marked unknown', () => {
    const noDay = subscription({ terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3 })

    expect(nextChargeOf(noDay, '2026-11-30')).toMatchObject({ day: '2027-03-01', isDayKnown: false })
  })

  it('stays due for its whole renewal month without a billing day', () => {
    const noDay = subscription({ terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3 })

    expect(nextChargeOf(noDay, '2027-03-15')).toMatchObject({ day: '2027-03-01', isDayKnown: false })
  })
})
