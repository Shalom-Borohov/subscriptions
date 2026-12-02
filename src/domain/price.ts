import { minorUnits } from './money'
import { MAXIMUM_SALARY_SHEKELS } from './types'

const PRICE_TEXT_PATTERN = /^\d+([.,]\d{1,2})?$/

const DECIMAL_COMMA = ','

const DECIMAL_POINT = '.'

const MAXIMUM_PRICE = 100_000

const RATE_TEXT_PATTERN = /^\d+([.,]\d{1,4})?$/

const MAXIMUM_RATE = 100

const SALARY_TEXT_PATTERN = /^(\d+|\d{1,3}(,\d{3})+)(\.0{1,2})?$/

const THOUSANDS_SEPARATORS = /,/g

const SIGNS_AND_SPACES = /[₪$\s]/g

const SHEKEL_SIGN_AND_SPACES = /[₪\s]/g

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

export function salaryInMinorUnits(text: string) {
  const bareNumber = text.replace(SHEKEL_SIGN_AND_SPACES, NOTHING)

  if (!SALARY_TEXT_PATTERN.test(bareNumber)) {
    return undefined
  }

  const shekels = Number(bareNumber.replace(THOUSANDS_SEPARATORS, NOTHING))

  return shekels > 0 && shekels <= MAXIMUM_SALARY_SHEKELS ? minorUnits(shekels) : undefined
}
