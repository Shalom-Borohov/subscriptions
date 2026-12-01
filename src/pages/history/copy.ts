import { isolate } from '../../copy/bidi'
import { COMMON_COPY } from '../../copy/common'

export const HISTORY_COPY = {
  yearMonths: (year: number) => `${COMMON_COPY.spendingOverTime} ${year}`,
  inYear: (year: number) => `ב־${year}`,
  average: 'ממוצע',
  perMonth: 'לחודש',
  empty: 'עדיין אין חודשים להציג.',
  ended: (name: string) => `${isolate(name)} הסתיים`,
  wentUp: (name: string) => `${isolate(name)} התייקר ב־`,
  wentDown: (name: string) => `${isolate(name)} הוזל ב־`,
  priceChanged: (name: string) => `${isolate(name)} שינה מחיר`,
  rateChanged: 'שער הדולר השתנה',
  andMore: (count: number) => `ועוד ${count}`,
  includesEnded: (name: string) => `כולל ${isolate(name)}, שהסתיים`,
  includesEndedMany: (name: string, count: number) => `כולל ${isolate(name)} ועוד ${count}, שהסתיימו`,
} as const
