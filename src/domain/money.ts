export const MONTHS_IN_YEAR = 12

const MINOR_UNITS_IN_MAJOR = 100

export type Spread = {
  twelfths: number
  isApproximate: boolean
}

export const NO_SPREAD: Spread = { twelfths: 0, isApproximate: false }

export const addSpreads = (first: Spread, second: Spread): Spread => ({
  twelfths: first.twelfths + second.twelfths,
  isApproximate: first.isApproximate || second.isApproximate,
})

export const perMonthShekels = ({ twelfths }: Spread) => Math.round(twelfths / (MONTHS_IN_YEAR * MINOR_UNITS_IN_MAJOR))

export const perYearShekels = ({ twelfths }: Spread) => Math.round(twelfths / MINOR_UNITS_IN_MAJOR)

export const shareOfSalary = ({ twelfths }: Spread, salaryInMinorUnits: number) =>
  twelfths / (salaryInMinorUnits * MONTHS_IN_YEAR)

export const majorUnits = (amountInMinorUnits: number) => amountInMinorUnits / MINOR_UNITS_IN_MAJOR

export const minorUnits = (amountInMajorUnits: number) => Math.round(amountInMajorUnits * MINOR_UNITS_IN_MAJOR)
