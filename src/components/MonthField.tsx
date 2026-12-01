import { useId } from 'react'
import { COMMON_COPY } from '../copy/common'
import { monthAndYearText } from '../copy/formats'
import type { MonthKey } from '../domain/month'

type MonthFieldProps = {
  label: string
  month: MonthKey
  defaultMonth: MonthKey
  earliest?: MonthKey
  latest?: MonthKey
  onChange: (month: MonthKey) => void
}

function rangeText(earliest: MonthKey | undefined, latest: MonthKey | undefined) {
  if (earliest) {
    return COMMON_COPY.monthsFrom(monthAndYearText(earliest))
  }

  return latest ? COMMON_COPY.monthsUntil(monthAndYearText(latest)) : undefined
}

function withinRange(month: MonthKey, earliest: MonthKey | undefined, latest: MonthKey | undefined) {
  if (earliest && month < earliest) {
    return earliest
  }

  return latest && month > latest ? latest : month
}

export function MonthField({ label, month, defaultMonth, earliest, latest, onChange }: MonthFieldProps) {
  const rangeId = useId()
  const range = rangeText(earliest, latest)

  return (
    <div className="form-field">
      <label className="form-field">
        <span className="field-label">{label}</span>
        <input
          className="field month-field"
          type="month"
          value={month}
          min={earliest}
          max={latest}
          aria-describedby={range ? rangeId : undefined}
          onChange={(event) => onChange(withinRange(event.target.value || defaultMonth, earliest, latest))}
        />
      </label>
      {range && (
        <span id={rangeId} className="quiet-text field-hint">
          {range}
        </span>
      )}
    </div>
  )
}
