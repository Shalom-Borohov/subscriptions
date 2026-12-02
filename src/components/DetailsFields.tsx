import { type ReactNode, type Ref, useId } from 'react'
import { COMMON_COPY } from '../copy/common'
import type { MonthKey } from '../domain/month'
import { CATEGORY_MAX_LENGTH, NOTE_MAX_LENGTH, PAID_WITH_MAX_LENGTH } from '../domain/types'
import { MonthField } from './MonthField'
import { NO_AUTOCOMPLETE } from './inputHints'
import { NoteField } from './NoteField'
import './forms.css'

export type DetailsDraft = {
  startMonth: MonthKey
  billingDay: number | undefined
  category: string
  paidWith: string
  note: string
}

type DetailsFieldsProps = {
  draft: DetailsDraft
  defaultStartMonth: MonthKey
  latestStartMonth?: MonthKey
  afterStartMonth?: ReactNode
  billingDayRef?: Ref<HTMLSelectElement>
  categoryChoices: string[]
  paidWithChoices: string[]
  onChange: (draft: DetailsDraft) => void
}

const DAYS_IN_LONGEST_MONTH = 31

const BILLING_DAYS = Array.from({ length: DAYS_IN_LONGEST_MONTH }, (_, place) => place + 1)

const NO_DAY = ''

function Suggestions({ id, choices }: { id: string; choices: string[] }) {
  return (
    <datalist id={id}>
      {choices.map((choice) => (
        <option key={choice} value={choice} />
      ))}
    </datalist>
  )
}

export function DetailsFields({
  draft,
  defaultStartMonth,
  latestStartMonth,
  afterStartMonth,
  billingDayRef,
  categoryChoices,
  paidWithChoices,
  onChange,
}: DetailsFieldsProps) {
  const categoriesId = useId()
  const paidWithId = useId()
  const change = (part: Partial<DetailsDraft>) => onChange({ ...draft, ...part })

  return (
    <>
      <MonthField
        label={COMMON_COPY.startMonth}
        month={draft.startMonth}
        defaultMonth={defaultStartMonth}
        latest={latestStartMonth}
        onChange={(startMonth) => change({ startMonth })}
      />
      {afterStartMonth}
      <label className="form-field">
        <span className="field-label">{COMMON_COPY.billingDay}</span>
        <select
          ref={billingDayRef}
          className="field"
          value={draft.billingDay ?? NO_DAY}
          onChange={(event) => change({ billingDay: event.target.value ? Number(event.target.value) : undefined })}
        >
          <option value={NO_DAY}>{COMMON_COPY.noBillingDay}</option>
          {BILLING_DAYS.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span className="field-label">{COMMON_COPY.category}</span>
        <input
          className="field"
          dir="auto"
          autoComplete={NO_AUTOCOMPLETE}
          maxLength={CATEGORY_MAX_LENGTH}
          list={categoriesId}
          value={draft.category}
          onChange={(event) => change({ category: event.target.value })}
        />
        <Suggestions id={categoriesId} choices={categoryChoices} />
      </label>
      <label className="form-field">
        <span className="field-label">{COMMON_COPY.paidWith}</span>
        <input
          className="field"
          dir="auto"
          autoComplete={NO_AUTOCOMPLETE}
          maxLength={PAID_WITH_MAX_LENGTH}
          list={paidWithId}
          value={draft.paidWith}
          onChange={(event) => change({ paidWith: event.target.value })}
        />
        <Suggestions id={paidWithId} choices={paidWithChoices} />
      </label>
      <NoteField
        label={COMMON_COPY.note}
        maxLength={NOTE_MAX_LENGTH}
        value={draft.note}
        onChange={(event) => change({ note: event.target.value })}
      />
    </>
  )
}
