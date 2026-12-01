import { IonContent, IonPage } from '@ionic/react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { MoreIcon } from '../../components/icons'
import { useRecordGone } from '../../components/useRecordGone'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { monthOf } from '../../domain/month'
import { HOME_PATH } from '../../navigation/paths'
import { SUBSCRIPTION_COPY } from './copy'
import { type OpenSheet, SubscriptionSheets } from './SubscriptionSheets'
import { SubscriptionView } from './SubscriptionView'
import { useSubscriptionMenu } from './useSubscriptionMenu'
import './subscription.css'

export function SubscriptionPage() {
  const { subscriptionId } = useParams()
  const records = useRecords()
  const today = useToday()
  const thisMonth = monthOf(today)
  const [openSheet, setOpenSheet] = useState<OpenSheet>()
  const subscription = records?.subscriptions.find(({ id }) => id === subscriptionId)
  const isGone = useRecordGone(subscription !== undefined, records !== undefined)

  const openMenu = useSubscriptionMenu({
    editDetails: () => setOpenSheet('editDetails'),
    end: () => setOpenSheet('end'),
  })

  return (
    <IonPage>
      <BackHeader
        backPath={HOME_PATH}
        backText={COMMON_COPY.appName}
        end={
          subscription && (
            <button
              type="button"
              className="round-button"
              aria-label={COMMON_COPY.more}
              onClick={() => openMenu(subscription, thisMonth)}
            >
              <MoreIcon />
            </button>
          )
        }
      />
      {records && subscription ? (
        <>
          <SubscriptionView subscription={subscription} records={records} today={today} onOpen={setOpenSheet} />
          <SubscriptionSheets
            subscription={subscription}
            thisMonth={thisMonth}
            openSheet={openSheet}
            onClose={() => setOpenSheet(undefined)}
          />
        </>
      ) : (
        <IonContent>{isGone && <p className="empty-note">{SUBSCRIPTION_COPY.deleted}</p>}</IonContent>
      )}
    </IonPage>
  )
}
