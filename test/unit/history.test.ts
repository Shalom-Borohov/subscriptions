import { describe, expect, it } from 'vitest'
import { averagePerMonth, historyYears } from '../../src/domain/history'
import { perMonthShekels } from '../../src/domain/money'
import { endSubscription } from '../../src/domain/periods'
import { monthlyTerms, subscription } from '../helpers/records'
import { SAMPLE_THIS_MONTH, sampleNetflix, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'

const sampleHistory = historyYears(sampleSubscriptions, sampleRates, SAMPLE_THIS_MONTH)

describe('the months of spending over time', () => {
  it('lists this year newest first, from this month back to January', () => {
    const [thisYear] = sampleHistory

    expect(thisYear.year).toBe(2026)
    expect(thisYear.months.map(({ month }) => month)).toEqual([
      '2026-11',
      '2026-10',
      '2026-09',
      '2026-08',
      '2026-07',
      '2026-06',
      '2026-05',
      '2026-04',
      '2026-03',
      '2026-02',
      '2026-01',
    ])
  })

  it('costs each month what was running in it', () => {
    const [thisYear] = sampleHistory

    expect(thisYear.months.map(({ total }) => perMonthShekels(total))).toEqual([
      491, 513, 513, 485, 477, 477, 465, 465, 465, 386, 386,
    ])
  })

  it('gives the year so far and its average per month', () => {
    const [thisYear] = sampleHistory

    expect(perMonthShekels(thisYear.total)).toBe(5119)
    expect(perMonthShekels(averagePerMonth(thisYear))).toBe(465)
  })

  it('goes back to the first month of the first subscription, and no further', () => {
    const oldestYear = sampleHistory[sampleHistory.length - 1]

    expect(sampleHistory.map(({ year }) => year)).toEqual([2026, 2025, 2024, 2023])
    expect(oldestYear.months[oldestYear.months.length - 1].month).toBe('2023-05')
  })

  it('lists nothing after this month', () => {
    const later = subscription({ terms: [monthlyTerms('2027-02', 1000)] })

    expect(historyYears([later], [], SAMPLE_THIS_MONTH)).toEqual([])
  })
})

describe('a subscription ended with a later last month', () => {
  it("still counts in this month's row, which names it", () => {
    const endedNetflix = endSubscription(sampleNetflix, SAMPLE_THIS_MONTH)
    const [thisYear] = historyYears([endedNetflix], [], SAMPLE_THIS_MONTH)
    const [thisMonth] = thisYear.months

    expect(perMonthShekels(thisMonth.total)).toBe(55)
    expect(thisMonth.includesEnded.map(({ name }) => name)).toEqual(['Netflix'])
  })
})
