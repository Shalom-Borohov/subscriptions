import { describe, expect, it } from 'vitest'
import { homeEntries } from '../../src/domain/homeList'
import { changeTerms } from '../../src/domain/terms'
import { homeRowParts } from '../../src/pages/home/rowParts'
import { subscription, yearlyTerms } from '../helpers/records'

const today = '2026-11-30'

describe('a home row ordered by date', () => {
  it('gives the monthly figure of the price charged on the next charge date', () => {
    const insurance = changeTerms(
      subscription({ name: 'ביטוח דירה', terms: [yearlyTerms('2026-03', 94800)], renewalMonth: 3, billingDay: 14 }),
      yearlyTerms('2027-03', 120000),
    )
    const [entry] = homeEntries([insurance], today, [])
    const { line, amount } = homeRowParts(entry, 'date', today, [])

    expect(amount).toBe('₪1,200')
    expect(line).toContainEqual(expect.objectContaining({ kind: 'amount', text: '₪100' }))
  })
})
