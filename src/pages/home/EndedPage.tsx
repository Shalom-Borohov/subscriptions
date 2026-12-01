import { IonContent, IonPage, useIonRouter } from '@ionic/react'
import { BackHeader } from '../../components/BackHeader'
import { COMMON_COPY } from '../../copy/common'
import { monthAndYearText, termsPriceText } from '../../copy/formats'
import { useRecords } from '../../data/hooks'
import { endedSubscriptions } from '../../domain/homeList'
import { endMonthOf } from '../../domain/periods'
import { latestTerms } from '../../domain/terms'
import type { Subscription } from '../../domain/types'
import { HOME_PATH, subscriptionPath } from '../../navigation/paths'
import { HOME_COPY } from './copy'
import type { LinePart } from './rowParts'
import { SubscriptionRow } from './SubscriptionRow'
import './home.css'

const ENDED_DOT = 'shade-ended'

function endedLine(subscription: Subscription): LinePart[] {
  const endMonth = endMonthOf(subscription)
  const ended: LinePart[] = endMonth ? [{ kind: 'words', text: HOME_COPY.endedIn(monthAndYearText(endMonth)) }] : []
  const isYearly = latestTerms(subscription).cycle === 'yearly'

  return isYearly ? [...ended, { kind: 'words', text: COMMON_COPY.yearly }] : ended
}

function EndedRows({ subscriptions }: { subscriptions: Subscription[] }) {
  const router = useIonRouter()

  if (subscriptions.length === 0) {
    return <p className="empty-note">{HOME_COPY.noEndedSubscriptions}</p>
  }

  return (
    <ul className="panel ended-rows" aria-label={HOME_COPY.endedSubscriptions}>
      {subscriptions.map((subscription) => (
        <SubscriptionRow
          key={subscription.id}
          name={subscription.name}
          dotClass={ENDED_DOT}
          line={endedLine(subscription)}
          amount={termsPriceText(latestTerms(subscription))}
          isAmountSoft
          onTap={() => router.push(subscriptionPath(subscription.id))}
        />
      ))}
    </ul>
  )
}

export function EndedPage() {
  const records = useRecords()

  return (
    <IonPage>
      <BackHeader backPath={HOME_PATH} backText={COMMON_COPY.appName} />
      <IonContent>
        <div className="page-body">
          <h1 className="page-title">{HOME_COPY.endedSubscriptions}</h1>
          {records && <EndedRows subscriptions={endedSubscriptions(records.subscriptions)} />}
        </div>
      </IonContent>
    </IonPage>
  )
}
