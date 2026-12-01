import { minorUnits } from './money'

const PRICE_TEXT_PATTERN = /^\d+([.,]\d{1,2})?$/

const DECIMAL_COMMA = ','

const DECIMAL_POINT = '.'

const MAXIMUM_PRICE = 100_000

const RATE_TEXT_PATTERN = /^\d+([.,]\d{1,4})?$/

const MAXIMUM_RATE = 100

const SIGNS_AND_SPACES = /[₪$\s]/g

const NOTHING = ''

function parsedNumber(text: string, pattern: RegExp, maximum: number) {
  const bareNumber = text.replace(SIGNS_AND_SPACES, NOTHING)

  if (!pattern.test(bareNumber)) {
    return undefined
  }

  const parsed = Number(bareNumber.replace(DECIMAL_COMMA, DECIMAL_POINT))

  return parsed > 0 && parsed <= maximum ? parsed : undefined
}

export function priceInMinorUnits(text: string) {
  const price = parsedNumber(text, PRICE_TEXT_PATTERN, MAXIMUM_PRICE)

  return price === undefined ? undefined : minorUnits(price)
}

export const parsedRate = (text: string) => parsedNumber(text, RATE_TEXT_PATTERN, MAXIMUM_RATE)
