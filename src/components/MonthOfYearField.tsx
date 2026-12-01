import { monthNameText } from '../copy/formats'
import { monthKey } from '../domain/month'

type MonthOfYearFieldProps = {
  label: string
  monthNumber: number
  onChange: (monthNumber: number) => void
}

const MONTH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

const ANY_YEAR = 2000

export function MonthOfYearField({ label, monthNumber, onChange }: MonthOfYearFieldProps) {
  return (
    <label className="form-field">
      <span className="field-label">{label}</span>
      <select className="field" value={monthNumber} onChange={(event) => onChange(Number(event.target.value))}>
        {MONTH_NUMBERS.map((number) => (
          <option key={number} value={number}>
            {monthNameText(monthKey(ANY_YEAR, number))}
          </option>
        ))}
      </select>
    </label>
  )
}
