import type { MonthKey } from '../../domain/month'
import { currentStartMonthOf, restartSubscription } from '../../domain/periods'
import { changeTerms, latestTerms, startMonthOf, termsShownIn } from '../../domain/terms'
import type { Subscription } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'
import { EditDetailsSheet } from './EditDetailsSheet'
import { EndSheet } from './EndSheet'
import { TermsSheet } from './TermsSheet'

export type OpenSheet = 'changePrice' | 'end' | 'restart' | 'editDetails' | 'addBillingDay' | undefined

type SubscriptionSheetsProps = {
  subscription: Subscription
  thisMonth: MonthKey
  openSheet: OpenSheet
  onClose: () => void
}

export function SubscriptionSheets({ subscription, thisMonth, openSheet, onClose }: SubscriptionSheetsProps) {
  return (
    <>
      <TermsSheet
        isOpen={openSheet === 'changePrice'}
        title={SUBSCRIPTION_COPY.changePrice}
        subscriptionId={subscription.id}
        presetTerms={termsShownIn(subscription, thisMonth)}
        presetRenewalMonth={subscription.renewalMonth}
        earliestMonth={startMonthOf(subscription)}
        thisMonth={thisMonth}
        change={changeTerms}
        onClose={onClose}
      />
      <TermsSheet
        isOpen={openSheet === 'restart'}
        title={SUBSCRIPTION_COPY.restartSubscription}
        subscriptionId={subscription.id}
        presetTerms={latestTerms(subscription)}
        presetRenewalMonth={subscription.renewalMonth}
        earliestMonth={currentStartMonthOf(subscription)}
        thisMonth={thisMonth}
        change={restartSubscription}
        onClose={onClose}
      />
      <EndSheet isOpen={openSheet === 'end'} subscription={subscription} thisMonth={thisMonth} onClose={onClose} />
      <EditDetailsSheet
        isOpen={openSheet === 'editDetails' || openSheet === 'addBillingDay'}
        subscription={subscription}
        focusesBillingDay={openSheet === 'addBillingDay'}
        onClose={onClose}
      />
    </>
  )
}
