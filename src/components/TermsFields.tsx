import { type Ref, useId } from 'react'
import { COMMON_COPY } from '../copy/common'
import { CURRENCY_SIGNS } from '../copy/formats'
import { CURRENCIES, type Cycle, CYCLES } from '../domain/types'
import { ChoiceGroup } from './ChoiceGroup'
import { NO_AUTOCOMPLETE } from './inputHints'
import { MonthOfYearField } from './MonthOfYearField'
import { needsRate, type TermsDraft } from './termsDraft'
import { isReadablePrice, isReadableRate, useFormatCheck } from './useFormatCheck'
import './forms.css'

type TermsFieldsProps = {
  draft: TermsDraft
  hasRate: boolean
  priceRef?: Ref<HTMLInputElement>
  onChange: (draft: TermsDraft) => void
}

const CYCLE_LABELS: Record<Cycle, string> = { monthly: COMMON_COPY.monthly, yearly: COMMON_COPY.yearly }

export const DECIMAL_KEYBOARD = 'decimal'

export function TermsFields({ draft, hasRate, priceRef, onChange }: TermsFieldsProps) {
  const priceId = useId()
  const rateHintId = useId()
  const priceCheck = useFormatCheck(isReadablePrice)
  const rateCheck = useFormatCheck(isReadableRate)
  const change = (part: Partial<TermsDraft>) => onChange({ ...draft, ...part })

  function changePrice(priceText: string) {
    priceCheck.clearWhenReadable(priceText)
    change({ priceText })
  }

  function changeRate(rateText: string) {
    rateCheck.clearWhenReadable(rateText)
    change({ rateText })
  }

  return (
    <>
      <div className="form-field">
        <label className="field-label" htmlFor={priceId}>
          {COMMON_COPY.price}
        </label>
        <div className="price-row">
          <input
            id={priceId}
            ref={priceRef}
            className="field price-field"
            inputMode={DECIMAL_KEYBOARD}
            autoComplete={NO_AUTOCOMPLETE}
            dir="ltr"
            value={draft.priceText}
            aria-invalid={priceCheck.isProblemShown}
            aria-describedby={priceCheck.isProblemShown ? priceCheck.problemId : undefined}
            onChange={(event) => changePrice(event.target.value)}
            onBlur={(event) => priceCheck.checkOnLeave(event.target.value)}
          />
          <ChoiceGroup
            className="currency-choice"
            label={COMMON_COPY.currency}
            choices={CURRENCIES}
            chosen={draft.currency}
            labelOf={(currency) => CURRENCY_SIGNS[currency]}
            onChoose={(currency) => change({ currency })}
          />
        </div>
        {priceCheck.isProblemShown && (
          <span id={priceCheck.problemId} className="field-hint field-problem">
            {COMMON_COPY.priceFormat}
          </span>
        )}
      </div>
      {needsRate(draft, hasRate) && (
        <div className="form-field">
          <label className="form-field">
            <span className="field-label">{COMMON_COPY.dollarRate}</span>
            <input
              className="field"
              inputMode={DECIMAL_KEYBOARD}
              autoComplete={NO_AUTOCOMPLETE}
              dir="ltr"
              value={draft.rateText}
              aria-invalid={rateCheck.isProblemShown}
              aria-describedby={rateCheck.isProblemShown ? `${rateCheck.problemId} ${rateHintId}` : rateHintId}
              onChange={(event) => changeRate(event.target.value)}
              onBlur={(event) => rateCheck.checkOnLeave(event.target.value)}
            />
          </label>
          {rateCheck.isProblemShown && (
            <span id={rateCheck.problemId} className="field-hint field-problem">
              {COMMON_COPY.rateFormat}
            </span>
          )}
          <span id={rateHintId} className="quiet-text field-hint">
            {COMMON_COPY.dollarRateHint}
          </span>
        </div>
      )}
      <ChoiceGroup
        label={COMMON_COPY.cycle}
        choices={CYCLES}
        chosen={draft.cycle}
        labelOf={(cycle) => CYCLE_LABELS[cycle]}
        onChoose={(cycle) => change({ cycle })}
      />
      {draft.cycle === 'yearly' && (
        <MonthOfYearField
          label={COMMON_COPY.renewalMonth}
          monthNumber={draft.renewalMonth}
          onChange={(renewalMonth) => change({ renewalMonth })}
        />
      )}
    </>
  )
}
