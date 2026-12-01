import { type KeyboardEvent, useState } from 'react'
import { Amount } from '../../components/Amount'
import { NO_AUTOCOMPLETE } from '../../components/inputHints'
import { isSubmittingReturn } from '../../components/returnKey'
import { DECIMAL_KEYBOARD } from '../../components/TermsFields'
import { useAction } from '../../components/useAction'
import { isReadableRate, useFormatCheck } from '../../components/useFormatCheck'
import { useMessageToast } from '../../components/useMessageToast'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { rateText } from '../../copy/formats'
import { useRecords } from '../../data/hooks'
import { setDollarRate } from '../../data/ratesRepo'
import { rateInMonth } from '../../domain/cost'
import { monthOf } from '../../domain/month'
import { parsedRate } from '../../domain/price'
import { SETTINGS_COPY } from './copy'

const DONE_ENTER_KEY_HINT = 'done'

export function DollarRateTile() {
  const records = useRecords()
  const thisMonth = monthOf(useToday())
  const run = useAction()
  const toast = useMessageToast()
  const [typed, setTyped] = useState('')
  const rateCheck = useFormatCheck(isReadableRate)
  const currentRate = records && rateInMonth(records.dollarRates, thisMonth)
  const newRate = parsedRate(typed)

  function changeTyped(text: string) {
    rateCheck.clearWhenReadable(text)
    setTyped(text)
  }

  function saveOnReturn(event: KeyboardEvent<HTMLInputElement>) {
    if (isSubmittingReturn(event.nativeEvent)) {
      event.preventDefault()
      save()
    }
  }

  function save() {
    if (newRate === undefined) {
      return
    }

    run(
      () => setDollarRate({ fromMonth: thisMonth, shekelsPerDollar: newRate }),
      () => {
        setTyped('')
        void toast(SETTINGS_COPY.rateSaved)
      },
    )
  }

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
          <div className="form-field">
            <label className="form-field">
              <span className="field-label">{SETTINGS_COPY.newRate}</span>
              <input
                className="field"
                inputMode={DECIMAL_KEYBOARD}
                autoComplete={NO_AUTOCOMPLETE}
                enterKeyHint={DONE_ENTER_KEY_HINT}
                dir="ltr"
                value={typed}
                aria-invalid={rateCheck.isProblemShown}
                aria-describedby={rateCheck.isProblemShown ? rateCheck.problemId : undefined}
                onChange={(event) => changeTyped(event.target.value)}
                onBlur={(event) => rateCheck.checkOnLeave(event.target.value)}
                onKeyDown={saveOnReturn}
              />
            </label>
            {rateCheck.isProblemShown && (
              <span id={rateCheck.problemId} className="field-hint field-problem">
                {COMMON_COPY.rateFormat}
              </span>
            )}
          </div>
          <button type="button" className="quiet-button settings-action" disabled={newRate === undefined} onClick={save}>
            {SETTINGS_COPY.saveRate}
          </button>
        </>
      )}
    </section>
  )
}
