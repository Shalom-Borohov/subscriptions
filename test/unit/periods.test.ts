import { describe, expect, it } from 'vitest'
import {
  defaultEndMonth,
  endSubscription,
  isEnded,
  isRunningIn,
  latestStartMonth,
  moveStart,
  pastEndMonth,
  restartSubscription,
  runningMonths,
} from '../../src/domain/periods'
import { termsInMonth } from '../../src/domain/terms'
import { monthlyTerms, subscription, yearlyTerms } from '../helpers/records'

const gym = subscription({ name: 'חדר כושר', terms: [monthlyTerms('2025-01', 21900)] })

const insurance = subscription({ name: 'ביטוח דירה', terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3 })

describe('running in a month', () => {
  it('starts counting in its start month', () => {
    expect(isRunningIn(gym, '2024-12')).toBe(false)
    expect(isRunningIn(gym, '2025-01')).toBe(true)
  })

  it('counts its end month and not the month after', () => {
    const ended = endSubscription(gym, '2026-11')

    expect(isRunningIn(ended, '2026-11')).toBe(true)
    expect(isRunningIn(ended, '2026-12')).toBe(false)
  })

  it('is ended as soon as it has an end, even one in a later month', () => {
    expect(isEnded(gym)).toBe(false)
    expect(isEnded(endSubscription(insurance, '2027-02'))).toBe(true)
  })
})

describe('the default end month', () => {
  it('is this month for a monthly one', () => {
    expect(defaultEndMonth(gym, '2026-11')).toBe('2026-11')
  })

  it('is the last month of the year already paid for a yearly one', () => {
    expect(defaultEndMonth(insurance, '2026-11')).toBe('2027-02')
    expect(defaultEndMonth(insurance, '2027-02')).toBe('2027-02')
  })

  it('starts a new paid year in the renewal month', () => {
    expect(defaultEndMonth(insurance, '2027-03')).toBe('2028-02')
  })
})

describe('the last month of one added after it ended', () => {
  it('is last month for a monthly one', () => {
    expect(pastEndMonth({ cycle: 'monthly', startMonth: '2025-11' }, '2026-12')).toBe('2026-11')
  })

  it('is the month before the latest renewal up to this month for a yearly one', () => {
    expect(pastEndMonth({ cycle: 'yearly', renewalMonth: 11, startMonth: '2025-11' }, '2026-12')).toBe('2026-10')
    expect(pastEndMonth({ cycle: 'yearly', renewalMonth: 11, startMonth: '2025-11' }, '2026-11')).toBe('2026-10')
    expect(pastEndMonth({ cycle: 'yearly', renewalMonth: 11, startMonth: '2023-11' }, '2026-12')).toBe('2026-10')
  })

  it('is the month before the first renewal when none has come since a yearly one started', () => {
    expect(pastEndMonth({ cycle: 'yearly', renewalMonth: 3, startMonth: '2025-03' }, '2026-02')).toBe('2026-02')
  })

  it('is never before the start month', () => {
    expect(pastEndMonth({ cycle: 'monthly', startMonth: '2026-11' }, '2026-11')).toBe('2026-11')
    expect(pastEndMonth({ cycle: 'monthly', startMonth: '2027-04' }, '2026-11')).toBe('2027-04')
  })
})

describe('restarting', () => {
  const ended = endSubscription(gym, '2026-03')

  it('opens a new period after a gap and keeps the earlier one', () => {
    const restarted = restartSubscription(ended, monthlyTerms('2026-09', 22900))

    expect(isEnded(restarted)).toBe(false)
    expect(isRunningIn(restarted, '2026-03')).toBe(true)
    expect(isRunningIn(restarted, '2026-05')).toBe(false)
    expect(isRunningIn(restarted, '2026-09')).toBe(true)
    expect(termsInMonth(restarted, '2026-09')?.amountInMinorUnits).toBe(22900)
    expect(termsInMonth(restarted, '2026-02')?.amountInMinorUnits).toBe(21900)
  })

  it('reopens the same period when the month is at or before the end month', () => {
    const restarted = restartSubscription(ended, monthlyTerms('2026-03', 21900))

    expect(restarted.periods).toEqual([{ startMonth: '2025-01' }])
    expect(restarted.terms).toEqual(gym.terms)
  })

  it('reopens the period of a yearly one whose paid year has not run out', () => {
    const endedInsurance = endSubscription(insurance, '2027-02')
    const restarted = restartSubscription(endedInsurance, yearlyTerms('2026-11', 94800))

    expect(restarted.periods).toEqual([{ startMonth: '2026-03' }])
    expect(restarted.terms).toEqual(insurance.terms)
  })

  it('takes the renewal month picked for the restart when the price stays the same', () => {
    const endedInsurance = endSubscription(insurance, '2027-02')
    const restarted = restartSubscription(endedInsurance, yearlyTerms('2027-06', 94800), 6)

    expect(restarted.terms).toEqual(insurance.terms)
    expect(restarted.renewalMonth).toBe(6)
  })
})

describe('moving the start month', () => {
  const withRise = subscription({ terms: [monthlyTerms('2024-03', 4690), monthlyTerms('2026-08', 5490)] })

  it('moves the first price with it', () => {
    const moved = moveStart(withRise, '2023-06')

    expect(moved.periods[0].startMonth).toBe('2023-06')
    expect(moved.terms[0].fromMonth).toBe('2023-06')
  })

  it('can go no later than the month before the second price', () => {
    expect(latestStartMonth(withRise)).toBe('2026-07')
    expect(() => moveStart(withRise, '2026-08')).toThrow()
  })

  it('can go no later than the end of the first period', () => {
    expect(latestStartMonth(endSubscription(gym, '2025-06'))).toBe('2025-06')
  })
})

describe('the months it ran', () => {
  it('lists every month it counted in, up to a month', () => {
    const restarted = restartSubscription(endSubscription(gym, '2025-02'), monthlyTerms('2025-04', 21900))

    expect(runningMonths(restarted, '2025-05')).toEqual(['2025-01', '2025-02', '2025-04', '2025-05'])
  })
})
