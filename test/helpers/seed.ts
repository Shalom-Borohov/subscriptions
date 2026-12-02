import { db } from '../../src/data/db'
import { allRecords } from '../../src/data/recordsContext'
import type { DollarRate, Salary, Subscription } from '../../src/domain/types'

export async function seedRecords(
  subscriptions: Subscription[],
  dollarRates: DollarRate[] = [],
  salaries: Salary[] = [],
) {
  await db.subscriptions.bulkPut(subscriptions)
  await db.dollarRates.bulkPut(dollarRates)
  await db.salaries.bulkPut(salaries)
}

export async function storedSubscription(subscriptionId: string) {
  const { subscriptions } = await allRecords()

  return subscriptions.find(({ id }) => id === subscriptionId)
}
