import { describe, expect, it } from 'vitest'
import {
  addMonths,
  chargeDayIn,
  entryInMonth,
  monthNumber,
  monthOf,
  monthsFromNewest,
  withEntryFromMonth,
} from '../../src/domain/month'

describe('months', () => {
  it('takes the month of a day', () => {
    expect(monthOf('2026-11-30')).toBe('2026-11')
  })

  it('adds and subtracts months across years', () => {
    expect(addMonths('2026-11', 2)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-03', -14)).toBe('2025-01')
  })

  it('reads the month number', () => {
    expect(monthNumber('2026-03')).toBe(3)
  })

  it('lists months from the newest back to the oldest', () => {
    expect(monthsFromNewest('2026-02', '2025-11')).toEqual(['2026-02', '2026-01', '2025-12', '2025-11'])
  })

  it('moves a billing day past the end of a short month to its last day', () => {
    expect(chargeDayIn('2026-11', 31)).toBe('2026-11-30')
    expect(chargeDayIn('2026-02', 30)).toBe('2026-02-28')
    expect(chargeDayIn('2028-02', 31)).toBe('2028-02-29')
    expect(chargeDayIn('2026-12', 3)).toBe('2026-12-03')
  })
})

describe('entries that start in a month', () => {
  const prices = [
    { fromMonth: '2024-03', amount: 4690 },
    { fromMonth: '2026-08', amount: 5490 },
  ]

  it('finds the entry that applies in a month', () => {
    expect(entryInMonth(prices, '2026-07')?.amount).toBe(4690)
    expect(entryInMonth(prices, '2026-08')?.amount).toBe(5490)
    expect(entryInMonth(prices, '2027-01')?.amount).toBe(5490)
  })

  it('finds nothing before the first entry', () => {
    expect(entryInMonth(prices, '2024-02')).toBeUndefined()
  })

  it('adds an entry in month order', () => {
    expect(withEntryFromMonth(prices, { fromMonth: '2025-01', amount: 4990 }).map(({ amount }) => amount)).toEqual([
      4690, 4990, 5490,
    ])
  })

  it('replaces the entry that starts in the same month', () => {
    expect(withEntryFromMonth(prices, { fromMonth: '2024-03', amount: 4490 })).toEqual([
      { fromMonth: '2024-03', amount: 4490 },
      { fromMonth: '2026-08', amount: 5490 },
    ])
  })
})
