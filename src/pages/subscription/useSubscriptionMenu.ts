import { useIonActionSheet, useIonAlert, useIonRouter } from '@ionic/react'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { deleteSubscription } from '../../data/subscriptionsRepo'
import type { MonthKey } from '../../domain/month'
import { isEnded, runningMonths } from '../../domain/periods'
import type { Subscription } from '../../domain/types'
import { HOME_PATH } from '../../navigation/paths'
import { SUBSCRIPTION_COPY } from './copy'

type MenuActions = {
  editDetails: () => void
  end: () => void
}

export function useSubscriptionMenu({ editDetails, end }: MenuActions) {
  const [presentActionSheet] = useIonActionSheet()
  const [presentAlert] = useIonAlert()
  const router = useIonRouter()
  const run = useAction()

  function askToDelete(subscription: Subscription, thisMonth: MonthKey) {
    const canEnd = !isEnded(subscription)
    const endButton = { text: SUBSCRIPTION_COPY.endSubscription, handler: end }

    void presentAlert({
      header: COMMON_COPY.deleteQuestion(subscription.name),
      message: SUBSCRIPTION_COPY.deleteMessage(runningMonths(subscription, thisMonth).length, canEnd),
      buttons: [
        ...(canEnd ? [endButton] : []),
        {
          text: COMMON_COPY.delete,
          role: 'destructive',
          handler: () =>
            run(
              () => deleteSubscription(subscription.id),
              () => router.push(HOME_PATH, 'back', 'replace'),
            ),
        },
        { text: COMMON_COPY.cancel, role: 'cancel' },
      ],
    })
  }

  return (subscription: Subscription, thisMonth: MonthKey) =>
    void presentActionSheet({
      buttons: [
        { text: SUBSCRIPTION_COPY.editDetails, handler: editDetails },
        { text: COMMON_COPY.delete, role: 'destructive', handler: () => askToDelete(subscription, thisMonth) },
        { text: COMMON_COPY.cancel, role: 'cancel' },
      ],
    })
}
