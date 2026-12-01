import { IonContent } from '@ionic/react'
import { useState } from 'react'
import { MonthField } from '../../components/MonthField'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { updateSubscription } from '../../data/subscriptionsRepo'
import type { MonthKey } from '../../domain/month'
import { defaultEndMonth, earliestEndMonth, endSubscription } from '../../domain/periods'
import type { Subscription } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'

type EndSheetProps = {
  isOpen: boolean
  subscription: Subscription
  thisMonth: MonthKey
  onClose: () => void
}

function EndForm({ subscription, thisMonth, onClose }: Omit<EndSheetProps, 'isOpen'>) {
  const run = useAction()
  const presetMonth = defaultEndMonth(subscription, thisMonth)
  const [lastMonth, setLastMonth] = useState(presetMonth)
  const [isSaving, setSaving] = useState(false)

  function end() {
    setSaving(true)
    run(
      () => updateSubscription(subscription.id, (stored) => endSubscription(stored, lastMonth)),
      onClose,
      () => setSaving(false),
    )
  }

  return (
    <>
      <SheetHeader title={SUBSCRIPTION_COPY.endSubscription} start={{ text: COMMON_COPY.cancel, onTap: onClose }} />
      <IonContent>
        <div className="sheet-body">
          <MonthField
            label={SUBSCRIPTION_COPY.lastMonth}
            month={lastMonth}
            defaultMonth={presetMonth}
            earliest={earliestEndMonth(subscription)}
            onChange={setLastMonth}
          />
          <button type="button" className="primary-button" disabled={isSaving} onClick={end}>
            {SUBSCRIPTION_COPY.endSubscription}
          </button>
        </div>
      </IonContent>
    </>
  )
}

export function EndSheet({ isOpen, ...formProps }: EndSheetProps) {
  return (
    <SheetModal name={SUBSCRIPTION_COPY.endSubscription} isOpen={isOpen} onDidDismiss={formProps.onClose}>
      <EndForm {...formProps} />
    </SheetModal>
  )
}
