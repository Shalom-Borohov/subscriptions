import { db } from '../../src/data/db'
import { allRecords } from '../../src/data/recordsContext'
import type { DollarRate, Subscription } from '../../src/domain/types'

export async function seedRecords(subscriptions: Subscription[], dollarRates: DollarRate[] = []) {
  await db.subscriptions.bulkPut(subscriptions)
  await db.dollarRates.bulkPut(dollarRates)
}

export async function storedSubscription(subscriptionId: string) {
  const { subscriptions } = await allRecords()

  return subscriptions.find(({ id }) => id === subscriptionId)
}
