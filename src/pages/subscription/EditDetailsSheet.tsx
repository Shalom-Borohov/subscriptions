import { IonContent } from '@ionic/react'
import { type RefObject, useRef, useState } from 'react'
import { DetailsFields, type DetailsDraft } from '../../components/DetailsFields'
import { BRAND_NAME_INPUT } from '../../components/inputHints'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { updateSubscription } from '../../data/subscriptionsRepo'
import { categoryChoices, paidWithChoices } from '../../domain/categories'
import { latestStartMonth, moveStart } from '../../domain/periods'
import { startMonthOf } from '../../domain/terms'
import type { Subscription } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'

type EditDetailsSheetProps = {
  isOpen: boolean
  subscription: Subscription
  focusesBillingDay: boolean
  onClose: () => void
}

const EMPTY_TEXT = ''


const detailsOf = (subscription: Subscription): DetailsDraft => ({
  startMonth: startMonthOf(subscription),
  billingDay: subscription.billingDay,
  category: subscription.category ?? EMPTY_TEXT,
  paidWith: subscription.paidWith ?? EMPTY_TEXT,
  note: subscription.note ?? EMPTY_TEXT,
})

function withDetails(subscription: Subscription, name: string, { startMonth, ...details }: DetailsDraft) {
  const named = { ...subscription, ...details, name }

  return startMonth === startMonthOf(subscription) ? named : moveStart(named, startMonth)
}

type EditDetailsFormProps = Pick<EditDetailsSheetProps, 'subscription' | 'onClose'> & {
  billingDayRef: RefObject<HTMLSelectElement | null>
}

function EditDetailsForm({ subscription, onClose, billingDayRef }: EditDetailsFormProps) {
  const records = useRecords()
  const run = useAction()
  const [name, setName] = useState(subscription.name)
  const [details, setDetails] = useState(() => detailsOf(subscription))
  const [isSaving, setSaving] = useState(false)
  const subscriptions = records?.subscriptions ?? []
  const canSave = name.trim() !== EMPTY_TEXT && !isSaving

  function save() {
    setSaving(true)
    run(
      () => updateSubscription(subscription.id, (stored) => withDetails(stored, name, details)),
      onClose,
      () => setSaving(false),
    )
  }

  return (
    <>
      <SheetHeader title={SUBSCRIPTION_COPY.editDetails} start={{ text: COMMON_COPY.cancel, onTap: onClose }} />
      <IonContent>
        <div className="sheet-body">
          <label className="form-field">
            <span className="field-label">{COMMON_COPY.name}</span>
            <input
              className="field"
              dir="auto"
              {...BRAND_NAME_INPUT}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <DetailsFields
            draft={details}
            defaultStartMonth={startMonthOf(subscription)}
            billingDayRef={billingDayRef}
            latestStartMonth={latestStartMonth(subscription)}
            categoryChoices={categoryChoices(subscriptions)}
            paidWithChoices={paidWithChoices(subscriptions)}
            onChange={setDetails}
          />
          <button type="button" className="primary-button" disabled={!canSave} onClick={save}>
            {COMMON_COPY.save}
          </button>
        </div>
      </IonContent>
    </>
  )
}

export function EditDetailsSheet({ isOpen, subscription, focusesBillingDay, onClose }: EditDetailsSheetProps) {
  const billingDayRef = useRef<HTMLSelectElement>(null)

  function focusBillingDay() {
    if (focusesBillingDay) {
      billingDayRef.current?.focus()
    }
  }

  return (
    <SheetModal
      name={SUBSCRIPTION_COPY.editDetails}
      isOpen={isOpen}
      onDidPresent={focusBillingDay}
      onDidDismiss={onClose}
    >
      <EditDetailsForm subscription={subscription} onClose={onClose} billingDayRef={billingDayRef} />
    </SheetModal>
  )
}
