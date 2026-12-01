import { describe, expect, it } from 'vitest'
import {
  chargeDayText,
  chargeDayWords,
  monthAndYearText,
  monthNameText,
  percentText,
  priceText,
  shekelsText,
  withApproximate,
} from '../../src/copy/formats'

describe('amounts', () => {
  it('show agorot in a price only when the price has them', () => {
    expect(priceText(5490, 'ILS')).toBe('₪54.90')
    expect(priceText(21900, 'ILS')).toBe('₪219')
    expect(priceText(2000, 'USD')).toBe('$20')
    expect(priceText(2050, 'USD')).toBe('$20.50')
  })

  it('show totals in whole shekels with a thousands separator', () => {
    expect(shekelsText(5887)).toBe('₪5,887')
    expect(shekelsText(491)).toBe('₪491')
  })

  it('mark an amount that came through the dollar rate', () => {
    expect(withApproximate('₪491', true)).toBe('≈ ₪491')
    expect(withApproximate('₪219', false)).toBe('₪219')
  })

  it('show a share as a whole percent, and a small share as at least 1%', () => {
    expect(percentText(0.446)).toBe('45%')
    expect(percentText(0.004)).toBe('1%')
    expect(percentText(0)).toBe('0%')
    expect(percentText(1)).toBe('100%')
  })
})

describe('named charge days', () => {
  it('tell a named day from a date', () => {
    expect(chargeDayWords('2026-12-01', '2026-11-30')).toEqual({ isNamedDay: true, text: 'מחר' })
    expect(chargeDayWords('2026-12-03', '2026-11-30')).toEqual({ isNamedDay: false, text: '3 בדצמבר' })
  })
})

describe('dates', () => {
  it('say today and tomorrow in words, other days as day and month', () => {
    expect(chargeDayText('2026-11-30', '2026-11-30')).toBe('היום')
    expect(chargeDayText('2026-12-01', '2026-11-30')).toBe('מחר')
    expect(chargeDayText('2026-12-03', '2026-11-30')).toBe('3 בדצמבר')
  })

  it('add the year only to a day a year or more away', () => {
    expect(chargeDayText('2027-03-14', '2026-11-30')).toBe('14 במרץ')
    expect(chargeDayText('2027-11-01', '2026-11-30')).toBe('1 בנובמבר 2027')
  })

  it('name a month with and without its year', () => {
    expect(monthAndYearText('2024-03')).toBe('מרץ 2024')
    expect(monthNameText('2026-11')).toBe('נובמבר')
  })
})
