import { Amount } from '../../components/Amount'
import { DECIMAL_KEYBOARD } from '../../components/TermsFields'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { rateText } from '../../copy/formats'
import { useRecords } from '../../data/hooks'
import { setDollarRate } from '../../data/ratesRepo'
import { rateInMonth } from '../../domain/cost'
import { monthOf } from '../../domain/month'
import { parsedRate } from '../../domain/price'
import { AmountEntry } from './AmountEntry'
import { SETTINGS_COPY } from './copy'

export function DollarRateTile() {
  const records = useRecords()
  const thisMonth = monthOf(useToday())
  const currentRate = records && rateInMonth(records.dollarRates, thisMonth)

  return (
    <section className="panel settings-tile">
      <h2>{SETTINGS_COPY.dollarRateTitle}</h2>
      {currentRate === undefined ? (
        <p className="quiet-text settings-note">{SETTINGS_COPY.noDollarRate}</p>
      ) : (
        <>
          <p className="settings-counts">
            {SETTINGS_COPY.currentRate} <Amount text={rateText(currentRate)} />
          </p>
          <p className="quiet-text settings-note">{SETTINGS_COPY.dollarRateNote}</p>
          <AmountEntry
            label={SETTINGS_COPY.newRate}
            keyboard={DECIMAL_KEYBOARD}
            saveLabel={SETTINGS_COPY.saveRate}
            formatHint={COMMON_COPY.rateFormat}
            savedMessage={SETTINGS_COPY.rateSaved}
            parse={parsedRate}
            onSave={(shekelsPerDollar) => setDollarRate({ fromMonth: thisMonth, shekelsPerDollar })}
          />
        </>
      )}
    </section>
  )
}
