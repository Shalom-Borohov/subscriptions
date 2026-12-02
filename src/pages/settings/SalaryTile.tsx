import { Amount } from '../../components/Amount'
import { WHOLE_NUMBER_KEYBOARD } from '../../components/inputHints'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { priceText } from '../../copy/formats'
import { useRecords } from '../../data/hooks'
import { setSalary } from '../../data/salaryRepo'
import { salaryInMonth } from '../../domain/cost'
import { monthOf } from '../../domain/month'
import { salaryInMinorUnits } from '../../domain/price'
import type { Currency } from '../../domain/types'
import { AmountEntry } from './AmountEntry'
import { SETTINGS_COPY } from './copy'

const SALARY_CURRENCY: Currency = 'ILS'

export function SalaryTile() {
  const records = useRecords()
  const thisMonth = monthOf(useToday())
  const currentSalary = records && salaryInMonth(records.salaries, thisMonth)

  return (
    <section className="panel settings-tile">
      <h2>{SETTINGS_COPY.salaryTitle}</h2>
      {currentSalary === undefined ? (
        <p className="quiet-text settings-note">{SETTINGS_COPY.noSalary}</p>
      ) : (
        <>
          <p className="settings-counts">
            {SETTINGS_COPY.currentSalary} <Amount text={priceText(currentSalary, SALARY_CURRENCY)} />
          </p>
          <p className="quiet-text settings-note">{SETTINGS_COPY.salaryNote}</p>
        </>
      )}
      <AmountEntry
        label={currentSalary === undefined ? SETTINGS_COPY.firstSalary : SETTINGS_COPY.newSalary}
        keyboard={WHOLE_NUMBER_KEYBOARD}
        saveLabel={SETTINGS_COPY.saveSalary}
        formatHint={COMMON_COPY.salaryFormat}
        savedMessage={SETTINGS_COPY.salarySaved}
        parse={salaryInMinorUnits}
        onSave={(amountInMinorUnits) => setSalary({ fromMonth: thisMonth, amountInMinorUnits })}
      />
    </section>
  )
}
