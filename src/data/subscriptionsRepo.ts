import { parse } from 'valibot'
import { type DollarRate, type Subscription, subscriptionSchema, type Terms } from '../domain/types'
import { db } from './db'
import { existing } from './errors'
import { setDollarRate } from './ratesRepo'

const SUBSCRIPTION = 'subscription'

type SubscriptionDraft = Pick<Subscription, 'name' | 'billingDay' | 'renewalMonth' | 'category' | 'paidWith' | 'note'> & {
  terms: Terms
}

const storedSubscription = async (subscriptionId: string) =>
  existing(await db.subscriptions.get(subscriptionId), SUBSCRIPTION, subscriptionId)

export const addSubscription = ({ terms, ...details }: SubscriptionDraft, firstDollarRate?: DollarRate) =>
  db.transaction('rw', db.subscriptions, db.dollarRates, async () => {
    const subscription = parse(subscriptionSchema, {
      id: crypto.randomUUID(),
      ...details,
      terms: [terms],
      periods: [{ startMonth: terms.fromMonth }],
    })

    if (firstDollarRate) {
      await setDollarRate(firstDollarRate)
    }

    await db.subscriptions.add(subscription)

    return subscription.id
  })

export const updateSubscription = (
  subscriptionId: string,
  change: (subscription: Subscription) => Subscription,
  firstDollarRate?: DollarRate,
) =>
  db.transaction('rw', db.subscriptions, db.dollarRates, async () => {
    await db.subscriptions.put(parse(subscriptionSchema, change(await storedSubscription(subscriptionId))))

    if (firstDollarRate) {
      await setDollarRate(firstDollarRate)
    }
  })

export const deleteSubscription = (subscriptionId: string) => db.subscriptions.delete(subscriptionId)
