import { describe, expect, it } from 'vitest'
import { changesInMonth } from '../../src/domain/monthChanges'
import { dollarRate, monthlyTerms, subscription } from '../helpers/records'
import { sampleRates, sampleSubscriptions } from '../helpers/sampleYear'

const describeChanges = (month: string) =>
  changesInMonth(sampleSubscriptions, sampleRates, month).map((change) => [change.kind, change.subscriptionName])

describe('what changed in a month', () => {
  it('names a subscription that ended on the first month without it', () => {
    expect(describeChanges('2026-11')).toEqual([['ended', 'Apple TV+']])
  })

  it('names a subscription added in its first month', () => {
    expect(describeChanges('2026-09')).toEqual([['added', 'YouTube Premium']])
  })

  it('names a price change with its old and new price', () => {
    const [change] = changesInMonth(sampleSubscriptions, sampleRates, '2026-08')

    expect(change).toMatchObject({ kind: 'priceChanged', subscriptionName: 'Netflix' })
    expect(change.kind === 'priceChanged' && [change.from.amountInMinorUnits, change.to.amountInMinorUnits]).toEqual(
      [4690, 5490],
    )
  })

  it('has nothing for a month like the one before', () => {
    expect(describeChanges('2026-07')).toEqual([])
  })

  it('puts the largest change first', () => {
    const small = subscription({ name: 'קטן', terms: [monthlyTerms('2026-05', 1000)] })
    const large = subscription({ name: 'גדול', terms: [monthlyTerms('2026-05', 9000)] })

    expect(changesInMonth([small, large], [], '2026-05').map(({ subscriptionName }) => subscriptionName)).toEqual([
      'גדול',
      'קטן',
    ])
  })

  it('names a new dollar rate when a dollar subscription costs differently because of it', () => {
    const claude = subscription({ name: 'Claude', terms: [monthlyTerms('2025-06', 2000, 'USD')] })
    const rates = [dollarRate('2025-06', 3.7), dollarRate('2026-12', 3.6)]
    const [change] = changesInMonth([claude], rates, '2026-12')

    expect(change).toMatchObject({ kind: 'rateChanged', shekelsPerDollar: 3.6 })
  })

  it('names no rate for the first rate, which the months before it already used', () => {
    const claude = subscription({ name: 'Claude', terms: [monthlyTerms('2025-06', 2000, 'USD')] })

    expect(changesInMonth([claude], [dollarRate('2026-01', 3.7)], '2026-01')).toEqual([])
  })

  it('names no rate when the same rate is saved again', () => {
    const claude = subscription({ name: 'Claude', terms: [monthlyTerms('2025-06', 2000, 'USD')] })
    const rates = [dollarRate('2025-06', 3.7), dollarRate('2026-12', 3.7)]

    expect(changesInMonth([claude], rates, '2026-12')).toEqual([])
  })

  it('leaves a dollar subscription that ended the month before out of the new rate', () => {
    const endedClaude = subscription({
      name: 'Claude',
      terms: [monthlyTerms('2025-06', 2000, 'USD')],
      periods: [{ startMonth: '2025-06', endMonth: '2026-11' }],
    })
    const rates = [dollarRate('2025-06', 3.7), dollarRate('2026-12', 3.6)]

    expect(changesInMonth([endedClaude], rates, '2026-12').map(({ kind }) => kind)).toEqual(['ended'])
  })
})
