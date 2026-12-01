import { useIonAlert } from '@ionic/react'
import { Amount } from '../../components/Amount'
import { ChevronIcon, RemoveIcon } from '../../components/icons'
import { useAction } from '../../components/useAction'
import { COMMON_COPY } from '../../copy/common'
import { monthAndYearText, termsPriceText } from '../../copy/formats'
import { joinParts } from '../../copy/joinParts'
import { updateSubscription } from '../../data/subscriptionsRepo'
import type { MonthKey } from '../../domain/month'
import { canRemoveTerms, removeTerms, termsCoveringAfterRemoval, termsShownIn } from '../../domain/terms'
import type { Subscription, Terms } from '../../domain/types'
import { SUBSCRIPTION_COPY } from './copy'

type PricePanelProps = {
  subscription: Subscription
  thisMonth: MonthKey
  onChangePrice: () => void
}

function PriceRowContent({ terms, isCurrent }: { terms: Terms; isCurrent: boolean }) {
  const label = joinParts([
    SUBSCRIPTION_COPY.fromMonth(monthAndYearText(terms.fromMonth)),
    terms.cycle === 'yearly' ? COMMON_COPY.perYear : undefined,
  ])

  return (
    <>
      <span className={isCurrent ? 'row-text is-current-price' : 'row-text'}>
        <span className="row-name">{label}</span>
      </span>
      <Amount text={termsPriceText(terms)} className="row-amount" />
    </>
  )
}

function useRemovePrice(subscription: Subscription) {
  const [presentAlert] = useIonAlert()
  const run = useAction()

  return (terms: Terms) =>
    void presentAlert({
      header: SUBSCRIPTION_COPY.removePriceQuestion(termsPriceText(terms)),
      message: SUBSCRIPTION_COPY.removePriceMessage(
        termsPriceText(termsCoveringAfterRemoval(subscription, terms.fromMonth)),
      ),
      buttons: [
        { text: COMMON_COPY.cancel, role: 'cancel' },
        {
          text: SUBSCRIPTION_COPY.remove,
          role: 'destructive',
          handler: () =>
            run(() => updateSubscription(subscription.id, (stored) => removeTerms(stored, terms.fromMonth))),
        },
      ],
    })
}

export function PricePanel({ subscription, thisMonth, onChangePrice }: PricePanelProps) {
  const askToRemove = useRemovePrice(subscription)
  const isRemovable = canRemoveTerms(subscription)
  const currentFromMonth = termsShownIn(subscription, thisMonth).fromMonth
  const newestFirst = [...subscription.terms].reverse()

  return (
    <>
      <h2 className="section-heading">{COMMON_COPY.price}</h2>
      <section className="panel" aria-label={SUBSCRIPTION_COPY.priceHistory}>
        {newestFirst.map((terms) => {
          const isCurrent = terms.fromMonth === currentFromMonth

          return isRemovable ? (
            <button
              key={terms.fromMonth}
              type="button"
              className="list-row price-history-row"
              onClick={() => askToRemove(terms)}
            >
              <PriceRowContent terms={terms} isCurrent={isCurrent} />
              <span className="remove-mark">
                <RemoveIcon />
                <span className="visually-hidden">{SUBSCRIPTION_COPY.remove}</span>
              </span>
            </button>
          ) : (
            <div key={terms.fromMonth} className="list-row price-history-row">
              <PriceRowContent terms={terms} isCurrent={isCurrent} />
            </div>
          )
        })}
        <button type="button" className="list-row price-history-row change-price-row" onClick={onChangePrice}>
          <span className="row-text">
            <span className="row-name">{SUBSCRIPTION_COPY.changePrice}</span>
          </span>
          <span className="chevron-icon">
            <ChevronIcon />
          </span>
        </button>
      </section>
    </>
  )
}
