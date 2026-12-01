import { describe, expect, it } from 'vitest'
import { canRemoveTerms, changeTerms, removeTerms, termsCoveringAfterRemoval, termsInMonth } from '../../src/domain/terms'
import { monthlyTerms, subscription, yearlyTerms } from '../helpers/records'

const netflix = subscription({ terms: [monthlyTerms('2024-03', 4690), monthlyTerms('2026-08', 5490)] })

const amountsOf = (changed: { terms: { amountInMinorUnits: number }[] }) =>
  changed.terms.map(({ amountInMinorUnits }) => amountInMinorUnits)

describe('the price in a month', () => {
  it('is the price that started last before or in that month', () => {
    expect(termsInMonth(netflix, '2026-07')?.amountInMinorUnits).toBe(4690)
    expect(termsInMonth(netflix, '2026-08')?.amountInMinorUnits).toBe(5490)
  })

  it('is missing before the subscription starts', () => {
    expect(termsInMonth(netflix, '2024-02')).toBeUndefined()
  })
})

describe('changing the price from a month', () => {
  it('keeps earlier months at the old price', () => {
    const changed = changeTerms(netflix, monthlyTerms('2026-12', 5990))

    expect(termsInMonth(changed, '2026-11')?.amountInMinorUnits).toBe(5490)
    expect(termsInMonth(changed, '2026-12')?.amountInMinorUnits).toBe(5990)
  })

  it('replaces the first price, with no extra entry, when the month is the first month', () => {
    expect(amountsOf(changeTerms(netflix, monthlyTerms('2024-03', 4490)))).toEqual([4490, 5490])
  })

  it('replaces a price that starts in the same month and keeps later ones', () => {
    const withFuture = changeTerms(netflix, monthlyTerms('2027-01', 5990))

    expect(amountsOf(changeTerms(withFuture, monthlyTerms('2026-08', 5290)))).toEqual([4690, 5290, 5990])
  })

  it('records a switch to yearly from a month with its renewal month', () => {
    const changed = changeTerms(netflix, yearlyTerms('2027-01', 54900), 1)

    expect(termsInMonth(changed, '2027-02')?.cycle).toBe('yearly')
    expect(termsInMonth(changed, '2026-12')?.cycle).toBe('monthly')
    expect(changed.renewalMonth).toBe(1)
  })

  it('records a switch to dollars from a month', () => {
    const changed = changeTerms(netflix, monthlyTerms('2027-01', 1500, 'USD'))

    expect(termsInMonth(changed, '2027-01')?.currency).toBe('USD')
    expect(termsInMonth(changed, '2026-12')?.currency).toBe('ILS')
  })

  it('adds no entry when the price, currency and cycle are those already in force that month', () => {
    expect(changeTerms(netflix, monthlyTerms('2026-12', 5490)).terms).toEqual(netflix.terms)
  })

  it('still takes the renewal month when the price stays the same', () => {
    const insurance = subscription({ terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3 })
    const changed = changeTerms(insurance, yearlyTerms('2026-11', 94800), 11)

    expect(changed.terms).toEqual(insurance.terms)
    expect(changed.renewalMonth).toBe(11)
  })

  it('refuses a month before the subscription started', () => {
    expect(() => changeTerms(netflix, monthlyTerms('2024-01', 4490))).toThrow()
  })
})

describe('removing a price', () => {
  const threePrices = changeTerms(netflix, monthlyTerms('2027-01', 5990))

  it('is possible only while there is more than one', () => {
    expect(canRemoveTerms(threePrices)).toBe(true)
    expect(canRemoveTerms(subscription({ terms: [monthlyTerms('2024-03', 4690)] }))).toBe(false)
  })

  it('lets the price before it cover its months when it is the current or a middle one', () => {
    expect(termsCoveringAfterRemoval(threePrices, '2027-01')?.amountInMinorUnits).toBe(5490)
    expect(amountsOf(removeTerms(threePrices, '2027-01'))).toEqual([4690, 5490])
    expect(termsCoveringAfterRemoval(threePrices, '2026-08')?.amountInMinorUnits).toBe(4690)
    expect(amountsOf(removeTerms(threePrices, '2026-08'))).toEqual([4690, 5990])
  })

  it('moves the next price back to the start when the first one is removed', () => {
    const removed = removeTerms(threePrices, '2024-03')

    expect(termsCoveringAfterRemoval(threePrices, '2024-03')?.amountInMinorUnits).toBe(5490)
    expect(removed.terms[0]).toEqual(monthlyTerms('2024-03', 5490))
    expect(termsInMonth(removed, '2025-01')?.amountInMinorUnits).toBe(5490)
  })
})
