import { IonContent } from '@ionic/react'
import { useState } from 'react'
import { MonthField } from '../../components/MonthField'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { TermsFields } from '../../components/TermsFields'
import {
  draftOfTerms,
  firstRateOfDraft,
  hasDollarRate,
  isDraftReady,
  renewalMonthOfDraft,
  type TermsDraft,
  termsOfDraft,
} from '../../components/termsDraft'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { updateSubscription } from '../../data/subscriptionsRepo'
import { laterOf, type MonthKey, monthNumber } from '../../domain/month'
import type { Subscription, Terms } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'

type TermsChange = (subscription: Subscription, terms: Terms, renewalMonth?: number) => Subscription

type TermsSheetProps = {
  isOpen: boolean
  title: string
  subscriptionId: string
  presetTerms: Terms
  presetRenewalMonth: number | undefined
  earliestMonth: MonthKey
  thisMonth: MonthKey
  change: TermsChange
  onClose: () => void
}

type TermsFormProps = Omit<TermsSheetProps, 'isOpen'>

function TermsForm({
  title,
  subscriptionId,
  presetTerms,
  presetRenewalMonth,
  earliestMonth,
  thisMonth,
  change,
  onClose,
}: TermsFormProps) {
  const records = useRecords()
  const run = useAction()
  const defaultMonth = laterOf(thisMonth, earliestMonth)
  const [fromMonth, setFromMonth] = useState(defaultMonth)
  const [draft, setDraft] = useState<TermsDraft>(() =>
    draftOfTerms(presetTerms, presetRenewalMonth ?? monthNumber(defaultMonth)),
  )
  const [isRenewalPicked, setRenewalPicked] = useState(false)
  const [isSaving, setSaving] = useState(false)
  const hasRate = hasDollarRate(records)
  const canSave = isDraftReady(draft, hasRate, fromMonth) && !isSaving

  function changeDraft(changed: TermsDraft) {
    if (changed.renewalMonth !== draft.renewalMonth) {
      setRenewalPicked(true)
    }

    setDraft(changed)
  }

  function changeMonth(month: MonthKey) {
    setFromMonth(month)

    if (presetRenewalMonth === undefined && !isRenewalPicked) {
      setDraft({ ...draft, renewalMonth: monthNumber(month) })
    }
  }

  function save() {
    const terms = termsOfDraft(draft, fromMonth)

    if (!terms) {
      return
    }

    const firstRate = firstRateOfDraft(draft, hasRate, thisMonth)

    setSaving(true)
    run(
      () => updateSubscription(subscriptionId, (stored) => change(stored, terms, renewalMonthOfDraft(draft)), firstRate),
      onClose,
      () => setSaving(false),
    )
  }

  return (
    <>
      <SheetHeader title={title} start={{ text: COMMON_COPY.cancel, onTap: onClose }} />
      <IonContent>
        <div className="sheet-body">
          <TermsFields draft={draft} hasRate={hasRate} onChange={changeDraft} />
          <MonthField
            label={SUBSCRIPTION_COPY.fromMonthField}
            month={fromMonth}
            defaultMonth={defaultMonth}
            earliest={earliestMonth}
            onChange={changeMonth}
          />
          <button type="button" className="primary-button" disabled={!canSave} onClick={save}>
            {COMMON_COPY.save}
          </button>
        </div>
      </IonContent>
    </>
  )
}

export function TermsSheet({ isOpen, ...formProps }: TermsSheetProps) {
  return (
    <SheetModal name={formProps.title} isOpen={isOpen} onDidDismiss={formProps.onClose}>
      <TermsForm {...formProps} />
    </SheetModal>
  )
}
