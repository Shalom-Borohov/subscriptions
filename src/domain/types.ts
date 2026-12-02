import {
  array,
  check,
  type InferOutput,
  integer,
  maxLength,
  maxValue,
  minLength,
  minValue,
  multipleOf,
  number,
  object,
  optional,
  picklist,
  pipe,
  regex,
  string,
  transform,
  trim,
} from 'valibot'
import { minorUnits } from './money'

const MINIMUM_NAME_LENGTH = 1

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

const FIRST_DAY = 1

const LAST_DAY = 31

const FIRST_MONTH = 1

const LAST_MONTH = 12

const SMALLEST_AMOUNT = 1

const MINIMUM_ENTRIES = 1

export const CURRENCIES = ['ILS', 'USD'] as const

export type Currency = (typeof CURRENCIES)[number]

export const CYCLES = ['monthly', 'yearly'] as const

export type Cycle = (typeof CYCLES)[number]

export const NAME_MAX_LENGTH = 80

export const CATEGORY_MAX_LENGTH = 40

export const PAID_WITH_MAX_LENGTH = 40

export const NOTE_MAX_LENGTH = 1000

export const MAXIMUM_SALARY_SHEKELS = 1_000_000

const WHOLE_SHEKEL = 1

const nameSchema = pipe(string(), trim(), minLength(MINIMUM_NAME_LENGTH), maxLength(NAME_MAX_LENGTH))

const optionalTextSchema = (longest: number) =>
  optional(
    pipe(
      string(),
      trim(),
      maxLength(longest),
      transform((text) => text || undefined),
    ),
  )

const monthKeySchema = pipe(string(), regex(MONTH_KEY_PATTERN))

const termsSchema = object({
  fromMonth: monthKeySchema,
  amountInMinorUnits: pipe(number(), integer(), minValue(SMALLEST_AMOUNT)),
  currency: picklist(CURRENCIES),
  cycle: picklist(CYCLES),
})

export type Terms = InferOutput<typeof termsSchema>

const periodSchema = object({
  startMonth: monthKeySchema,
  endMonth: optional(monthKeySchema),
})

export type Period = InferOutput<typeof periodSchema>

const eachAfterPrevious = <Entry>(entries: Entry[], isAfter: (entry: Entry, previous: Entry) => boolean) =>
  entries.every((entry, place) => place === 0 || isAfter(entry, entries[place - 1]))

const isInOrder = (months: string[]) => eachAfterPrevious(months, (month, previous) => previous < month)

const periodsInOrder = (periods: Period[]) =>
  periods.every(({ startMonth, endMonth }) => endMonth === undefined || startMonth <= endMonth) &&
  eachAfterPrevious(periods, (period, previous) => (previous.endMonth ?? period.startMonth) < period.startMonth)

const onlyLastPeriodOpen = (periods: Period[]) =>
  periods.every(({ endMonth }, place) => place === periods.length - 1 || endMonth !== undefined)

export const subscriptionSchema = pipe(
  object({
    id: string(),
    name: nameSchema,
    terms: pipe(array(termsSchema), minLength(MINIMUM_ENTRIES)),
    periods: pipe(array(periodSchema), minLength(MINIMUM_ENTRIES)),
    billingDay: optional(pipe(number(), integer(), minValue(FIRST_DAY), maxValue(LAST_DAY))),
    renewalMonth: optional(pipe(number(), integer(), minValue(FIRST_MONTH), maxValue(LAST_MONTH))),
    category: optionalTextSchema(CATEGORY_MAX_LENGTH),
    paidWith: optionalTextSchema(PAID_WITH_MAX_LENGTH),
    note: optionalTextSchema(NOTE_MAX_LENGTH),
  }),
  check(({ terms }) => isInOrder(terms.map(({ fromMonth }) => fromMonth)), 'prices out of month order'),
  check(({ periods }) => periodsInOrder(periods) && onlyLastPeriodOpen(periods), 'periods out of order'),
  check(({ terms, periods }) => terms[0].fromMonth === periods[0].startMonth, 'first price not in the start month'),
  check(
    ({ terms, renewalMonth }) => renewalMonth !== undefined || terms.every(({ cycle }) => cycle === 'monthly'),
    'yearly without a renewal month',
  ),
)

export type Subscription = InferOutput<typeof subscriptionSchema>

export const dollarRateSchema = object({
  fromMonth: monthKeySchema,
  shekelsPerDollar: pipe(number(), minValue(Number.MIN_VALUE)),
})

export type DollarRate = InferOutput<typeof dollarRateSchema>

export const salarySchema = object({
  fromMonth: monthKeySchema,
  amountInMinorUnits: pipe(
    number(),
    integer(),
    multipleOf(minorUnits(WHOLE_SHEKEL)),
    minValue(minorUnits(WHOLE_SHEKEL)),
    maxValue(minorUnits(MAXIMUM_SALARY_SHEKELS)),
  ),
})

export type Salary = InferOutput<typeof salarySchema>

export type Records = {
  subscriptions: Subscription[]
  dollarRates: DollarRate[]
  salaries: Salary[]
}
