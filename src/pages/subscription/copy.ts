import { isolate } from '../../copy/bidi'
import { COMMON_COPY } from '../../copy/common'

const NO_MONTHS = 0

export const SUBSCRIPTION_COPY = {
  deleted: 'המנוי הזה נמחק.',
  priceHistory: 'היסטוריית מחיר',
  changePrice: 'שינוי מחיר',
  remove: 'הסרה',
  endSubscription: 'סיום המנוי',
  restartSubscription: 'חידוש המנוי',
  editDetails: 'עריכת פרטים',
  addBillingDay: 'הוספת יום חיוב',
  lastMonth: 'החודש האחרון',
  fromMonthField: 'החל מחודש',
  barLabel: (name: string, percent: string) => `${name} הוא כ־${percent} מהסכום החודשי`,
  shareOfMonth: (percent: string) => `${percent} מהחודש`,
  nextChargeOnDate: (dateText: string) => `החיוב הבא ב־${dateText}`,
  nextChargeOnNamedDay: (dayWord: string) => `החיוב הבא ${dayWord}`,
  ranFor: (monthCount: number, lastMonthText: string) =>
    `${COMMON_COPY.monthCount(monthCount)}${COMMON_COPY.separator}עד ${lastMonthText}`,
  fromMonth: (monthText: string) => `מ${monthText}`,
  since: (monthText: string) => ` מאז ${monthText}`,
  removePriceQuestion: (priceText: string) => `להסיר את המחיר ${isolate(priceText)}?`,
  removePriceMessage: (coveringPriceText: string) => `החודשים שלו יחושבו לפי ${isolate(coveringPriceText)}.`,
  deleteMessage: (monthCount: number, canEnd: boolean) => {
    const months =
      monthCount === NO_MONTHS
        ? 'הוא עוד לא נכלל באף חודש.'
        : `הוא נכלל ב־${COMMON_COPY.monthCount(monthCount)}, ומהם הוא יימחק.`

    return canEnd && monthCount !== NO_MONTHS ? `${months} כדי שיישאר בהם, אפשר לסיים אותו.` : months
  },
} as const
