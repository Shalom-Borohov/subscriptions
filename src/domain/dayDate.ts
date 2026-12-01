import { MONTH_OFFSET, twoDigits } from './month'

const DATE_PART_SEPARATOR = '-'

export function dayDateOf(time: number) {
  const date = new Date(time)

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + MONTH_OFFSET)}-${twoDigits(date.getDate())}`
}

export function dayDateToLocal(dayDate: string) {
  const [year, month, day] = dayDate.split(DATE_PART_SEPARATOR).map(Number)

  return new Date(year, month - MONTH_OFFSET, day)
}
