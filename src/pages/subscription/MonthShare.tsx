import { ChevronIcon } from '../../components/icons'
import { ShareBar } from '../../components/ShareBar'
import { COMMON_COPY } from '../../copy/common'
import { chargeDayWords, monthAndYearText, percentText } from '../../copy/formats'
import { joinParts } from '../../copy/joinParts'
import { homeBar, homeEntries } from '../../domain/homeList'
import { nextChargeOf } from '../../domain/nextCharge'
import { endMonthOf, runningMonths } from '../../domain/periods'
import type { Records, Subscription } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'

type MonthShareProps = {
  subscription: Subscription
  records: Records
  today: string
  onAddBillingDay: () => void
}

const OWN_SHADE_CLASS = 'shade-darkest'

const OTHER_SHADE_CLASS = 'shade-other'

function nextChargeText(subscription: Subscription, today: string) {
  const nextCharge = nextChargeOf(subscription, today)

  if (!nextCharge) {
    return undefined
  }

  const { isNamedDay, text } = chargeDayWords(nextCharge.day, today)

  return isNamedDay ? SUBSCRIPTION_COPY.nextChargeOnNamedDay(text) : SUBSCRIPTION_COPY.nextChargeOnDate(text)
}

function RanMonths({ subscription, lastMonth }: { subscription: Subscription; lastMonth: string }) {
  return (
    <p className="share-line">
      {SUBSCRIPTION_COPY.ranFor(runningMonths(subscription, lastMonth).length, monthAndYearText(lastMonth))}
    </p>
  )
}

export function MonthShare({ subscription, records, today, onAddBillingDay }: MonthShareProps) {
  const endMonth = endMonthOf(subscription)

  if (endMonth) {
    return <RanMonths subscription={subscription} lastMonth={endMonth} />
  }

  const entry = homeEntries(records.subscriptions, today, records.dollarRates).find(
    (homeEntry) => homeEntry.subscription.id === subscription.id,
  )

  const ownPiece = entry?.piece
  const startsIn = entry?.startsIn
  const hasBillingDay = subscription.billingDay !== undefined
  const startsLater = startsIn ? COMMON_COPY.startsIn(monthAndYearText(startsIn)) : undefined
  const shareText = ownPiece ? SUBSCRIPTION_COPY.shareOfMonth(percentText(ownPiece.share)) : startsLater
  const line = joinParts([shareText, hasBillingDay ? nextChargeText(subscription, today) : undefined])

  return (
    <>
      {ownPiece && (
        <ShareBar
          className="subscription-bar"
          label={SUBSCRIPTION_COPY.barLabel(subscription.name, percentText(ownPiece.share))}
          pieces={homeBar(records.subscriptions, today, records.dollarRates).map(({ subscriptionId, share }) => ({
            key: subscriptionId,
            share,
            shadeClass: subscriptionId === subscription.id ? OWN_SHADE_CLASS : OTHER_SHADE_CLASS,
          }))}
        />
      )}
      {line && <p className="share-line">{line}</p>}
      {!hasBillingDay && (
        <button type="button" className="add-day-button" onClick={onAddBillingDay}>
          {SUBSCRIPTION_COPY.addBillingDay}
          <span className="chevron-icon">
            <ChevronIcon />
          </span>
        </button>
      )}
    </>
  )
}
