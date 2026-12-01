import { Amount } from '../../components/Amount'
import { COMMON_COPY } from '../../copy/common'
import { perMonthText, termsPriceText } from '../../copy/formats'
import { termsSpread } from '../../domain/cost'
import type { MonthKey } from '../../domain/month'
import type { DollarRate, Terms } from '../../domain/types'

type PriceLineProps = {
  terms: Terms
  rates: readonly DollarRate[]
  month: MonthKey
}

export function PriceLine({ terms, rates, month }: PriceLineProps) {
  const isYearly = terms.cycle === 'yearly'
  const showsPerMonthFigure = isYearly || terms.currency === 'USD'

  return (
    <p className="price-line">
      <Amount text={termsPriceText(terms)} className="price-amount" />
      <span className="price-beside">
        {isYearly && `${COMMON_COPY.perYear}${COMMON_COPY.separator}`}
        {showsPerMonthFigure && (
          <>
            <Amount text={perMonthText(termsSpread(terms, rates, month))} />{' '}
          </>
        )}
        {COMMON_COPY.perMonth}
      </span>
    </p>
  )
}
