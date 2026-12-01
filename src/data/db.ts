import Dexie, { type EntityTable } from 'dexie'
import type { DollarRate, Subscription } from '../domain/types'

const DB_NAME = 'subscriptions'

class SubscriptionsDb extends Dexie {
  declare subscriptions: EntityTable<Subscription, 'id'>
  declare dollarRates: EntityTable<DollarRate, 'fromMonth'>

  constructor() {
    super(DB_NAME)
    this.version(1).stores({
      subscriptions: 'id',
      dollarRates: 'fromMonth',
    })
  }
}

export const db = new SubscriptionsDb()

export const allTables = () => [db.subscriptions, db.dollarRates]
