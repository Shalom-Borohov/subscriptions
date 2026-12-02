import { describe, expect, it } from 'vitest'
import { costSinceStart, monthTotal, rateInMonth, salaryInMonth, spreadInMonth } from '../../src/domain/cost'
import { perMonthShekels, perYearShekels, shareOfSalary } from '../../src/domain/money'
import { endSubscription } from '../../src/domain/periods'
import { changeTerms } from '../../src/domain/terms'
import { dollarRate, monthlyTerms, salary, subscription, yearlyTerms } from '../helpers/records'

const rates = [dollarRate('2026-01', 3.7), dollarRate('2026-12', 3.6)]

const sampleMonth = [
  subscription({ name: 'חדר כושר', terms: [monthlyTerms('2025-01', 21900)] }),
  subscription({ name: 'ביטוח דירה', terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3 }),
  subscription({ name: 'Claude', terms: [monthlyTerms('2025-06', 2000, 'USD')] }),
  subscription({ name: 'Netflix', terms: [monthlyTerms('2024-03', 4690), monthlyTerms('2026-08', 5490)] }),
  subscription({ name: 'YouTube Premium', terms: [monthlyTerms('2026-09', 2790)] }),
  subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)] }),
  subscription({ name: 'iCloud+', terms: [monthlyTerms('2026-06', 1190)] }),
]

describe('a yearly price', () => {
  const insurance = subscription({ terms: [yearlyTerms('2026-01', 10000)], renewalMonth: 1 })

  it('counts a twelfth in each month, and twelve months make the yearly price exactly', () => {
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']
    const yearTwelfths = months.reduce((sum, month) => sum + spreadInMonth(insurance, `2026-${month}`, []), 0)

    expect(perMonthShekels({ twelfths: spreadInMonth(insurance, '2026-05', []), isApproximate: false })).toBe(8)
    expect(perMonthShekels({ twelfths: yearTwelfths, isApproximate: false })).toBe(100)
  })
})

describe("a month's total", () => {
  it('adds the sample month to about ₪491, and its year to ₪5,887', () => {
    const total = monthTotal(sampleMonth, '2026-11', rates)

    expect(perMonthShekels(total)).toBe(491)
    expect(perYearShekels(total)).toBe(5887)
    expect(total.isApproximate).toBe(true)
  })

  it('is exact when no dollar subscription counts', () => {
    expect(monthTotal(sampleMonth.slice(0, 2), '2026-11', rates).isApproximate).toBe(false)
  })

  it('rounds a total on half a shekel up every time', () => {
    const halves = [subscription({ terms: [monthlyTerms('2026-01', 1050)] })]

    expect(perMonthShekels(monthTotal(halves, '2026-02', []))).toBe(11)
  })

  it('leaves out subscriptions that have not started and months after the end', () => {
    const ended = endSubscription(sampleMonth[0], '2026-10')

    expect(perMonthShekels(monthTotal([ended, sampleMonth[4]], '2026-08', []))).toBe(219)
    expect(perMonthShekels(monthTotal([ended, sampleMonth[4]], '2026-11', []))).toBe(28)
  })

  it('keeps earlier months at the earlier price', () => {
    const netflix = sampleMonth[3]

    expect(spreadInMonth(netflix, '2026-07', [])).toBe(4690 * 12)
    expect(spreadInMonth(changeTerms(netflix, monthlyTerms('2026-12', 5990)), '2026-11', [])).toBe(5490 * 12)
  })
})

describe('the salary', () => {
  const salaries = [salary('2026-03', 12000), salary('2026-11', 14000)]

  it('applies from its month on, and a month before the first has none', () => {
    expect(salaryInMonth(salaries, '2026-02')).toBeUndefined()
    expect(salaryInMonth(salaries, '2026-03')).toBe(1200000)
    expect(salaryInMonth(salaries, '2026-10')).toBe(1200000)
    expect(salaryInMonth(salaries, '2026-12')).toBe(1400000)
  })

  it('is what a month of subscriptions is measured against', () => {
    expect(shareOfSalary({ twelfths: 49100 * 12, isApproximate: false }, 1400000)).toBeCloseTo(0.0351)
    expect(shareOfSalary({ twelfths: 1500000 * 12, isApproximate: false }, 1200000)).toBe(1.25)
  })
})

describe('the dollar rate', () => {
  it('applies from its month on, and the earliest rate covers the months before it', () => {
    expect(rateInMonth(rates, '2026-11')).toBe(3.7)
    expect(rateInMonth(rates, '2026-12')).toBe(3.6)
    expect(rateInMonth(rates, '2025-06')).toBe(3.7)
  })

  it('converts a dollar price into whole agorot at the rate of each month', () => {
    const claude = sampleMonth[2]

    expect(spreadInMonth(claude, '2026-11', rates)).toBe(7400 * 12)
    expect(spreadInMonth(claude, '2026-12', rates)).toBe(7200 * 12)
  })

  it('converts a yearly dollar price', () => {
    const yearlyDollars = subscription({ terms: [yearlyTerms('2026-01', 10000, 'USD')], renewalMonth: 1 })

    expect(spreadInMonth(yearlyDollars, '2026-05', rates)).toBe(37000)
  })
})

describe('cost since the start', () => {
  it('adds every month it ran in, up to this month', () => {
    const netflix = sampleMonth[3]
    const since = costSinceStart(netflix, '2026-11', [])

    expect(perMonthShekels(since)).toBe(1580)
  })
})
