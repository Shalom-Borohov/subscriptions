import { describe, expect, it } from 'vitest'
import { parsedRate, priceInMinorUnits } from '../../src/domain/price'

describe('a typed price', () => {
  it('becomes whole agorot or cents', () => {
    expect(priceInMinorUnits('54.90')).toBe(5490)
    expect(priceInMinorUnits(' 219 ')).toBe(21900)
    expect(priceInMinorUnits('54,9')).toBe(5490)
    expect(priceInMinorUnits('0.29')).toBe(29)
  })

  it('is refused when it is empty, zero, has three decimals or is not a number', () => {
    expect(priceInMinorUnits('')).toBeUndefined()
    expect(priceInMinorUnits('0')).toBeUndefined()
    expect(priceInMinorUnits('5.999')).toBeUndefined()
    expect(priceInMinorUnits('abc')).toBeUndefined()
  })

  it('reads a pasted price with its currency sign and spaces', () => {
    expect(priceInMinorUnits('₪54.90')).toBe(5490)
    expect(priceInMinorUnits('$ 20')).toBe(2000)
    expect(priceInMinorUnits('1 000')).toBe(100000)
  })
})

describe('a typed dollar rate', () => {
  it('takes up to four decimals', () => {
    expect(parsedRate('3.7')).toBe(3.7)
    expect(parsedRate('3,6512')).toBe(3.6512)
    expect(parsedRate('0')).toBeUndefined()
    expect(parsedRate('₪ 3.7')).toBe(3.7)
  })
})
