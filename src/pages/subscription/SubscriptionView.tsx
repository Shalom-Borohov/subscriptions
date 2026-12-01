import { IonContent } from '@ionic/react'
import { Amount } from '../../components/Amount'
import { isolate } from '../../copy/bidi'
import { monthAndYearText, perMonthText } from '../../copy/formats'
import { joinParts } from '../../copy/joinParts'
import { costSinceStart } from '../../domain/cost'
import { monthOf } from '../../domain/month'
import { isEnded } from '../../domain/periods'
import { startMonthOf, termsShownIn } from '../../domain/terms'
import type { Records, Subscription } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'
import { MonthShare } from './MonthShare'
import { PriceLine } from './PriceLine'
import { PricePanel } from './PricePanel'
import type { OpenSheet } from './SubscriptionSheets'

type SubscriptionViewProps = {
  subscription: Subscription
  records: Records
  today: string
  onOpen: (sheet: OpenSheet) => void
}

const isolatedOrNothing = (text: string | undefined) => (text === undefined ? undefined : isolate(text))

function CostSinceStart({ subscription, records, today }: Omit<SubscriptionViewProps, 'onOpen'>) {
  const startMonth = startMonthOf(subscription)
  const thisMonth = monthOf(today)

  if (startMonth > thisMonth) {
    return null
  }

  return (
    <p className="cost-line">
      <Amount text={perMonthText(costSinceStart(subscription, thisMonth, records.dollarRates))} />
      {SUBSCRIPTION_COPY.since(monthAndYearText(startMonth))}
    </p>
  )
}

export function SubscriptionView({ subscription, records, today, onOpen }: SubscriptionViewProps) {
  const thisMonth = monthOf(today)
  const details = joinParts([isolatedOrNothing(subscription.category), isolatedOrNothing(subscription.paidWith)])
  const ended = isEnded(subscription)

  return (
    <IonContent>
      <div className="page-body subscription-body">
        <section className="subscription-head">
          <h1 className="subscription-name">
            <bdi>{subscription.name}</bdi>
          </h1>
          {details && <p className="subscription-details">{details}</p>}
          <PriceLine terms={termsShownIn(subscription, thisMonth)} rates={records.dollarRates} month={thisMonth} />
          <MonthShare
            subscription={subscription}
            records={records}
            today={today}
            onAddBillingDay={() => onOpen('addBillingDay')}
          />
          {subscription.note && (
            <p className="subscription-note" dir="auto">
              {subscription.note}
            </p>
          )}
        </section>
        <PricePanel subscription={subscription} thisMonth={thisMonth} onChangePrice={() => onOpen('changePrice')} />
        <CostSinceStart subscription={subscription} records={records} today={today} />
        <div className="subscription-end">
          <button type="button" className="quiet-button" onClick={() => onOpen(ended ? 'restart' : 'end')}>
            {ended ? SUBSCRIPTION_COPY.restartSubscription : SUBSCRIPTION_COPY.endSubscription}
          </button>
        </div>
      </div>
    </IonContent>
  )
}
