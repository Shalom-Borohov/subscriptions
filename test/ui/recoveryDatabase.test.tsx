import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { allRecords } from '../../src/data/recordsContext'
import { EXPORT_BUTTON, HOME_HASH, openAppAt, sharedArchive, silenceRenderErrors } from '../helpers/recovery'
import { stubShare } from '../helpers/share'

const STORED_VERSION_OF_FIRST_SCHEMA = 10

const SUBSCRIPTIONS_STORE = 'subscriptions'

const RATES_STORE = 'dollarRates'

const netflix = {
  id: 'subscription-1',
  name: 'Netflix',
  terms: [{ fromMonth: '2024-03', amountInMinorUnits: 5490, currency: 'ILS', cycle: 'monthly' }],
  periods: [{ startMonth: '2024-03' }],
}

const subscriptionWithoutName = { id: 'subscription-2', terms: [], periods: [] }

const rate = { fromMonth: '2026-01', shekelsPerDollar: 3.7 }

const SUBSCRIPTION_ROWS = [netflix, subscriptionWithoutName]

function requestDone(request: IDBRequest | IDBOpenDBRequest) {
  return new Promise<void>((resolve, reject) => {
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

async function storeWithSubscriptionsKeyedDifferently() {
  const request = indexedDB.open(db.name, STORED_VERSION_OF_FIRST_SCHEMA)

  request.onupgradeneeded = () => {
    const subscriptionStore = request.result.createObjectStore(SUBSCRIPTIONS_STORE, { autoIncrement: true })

    SUBSCRIPTION_ROWS.forEach((row) => subscriptionStore.add(row))
    request.result.createObjectStore(RATES_STORE, { keyPath: 'fromMonth' }).add(rate)
  }

  await requestDone(request)
  request.result.close()
}

async function storeOfFirstSchema() {
  const request = indexedDB.open(db.name, STORED_VERSION_OF_FIRST_SCHEMA)

  request.onupgradeneeded = () => {
    request.result.createObjectStore(SUBSCRIPTIONS_STORE, { keyPath: 'id' }).add(netflix)
    request.result.createObjectStore(RATES_STORE, { keyPath: 'fromMonth' }).add(rate)
  }

  await requestDone(request)
  request.result.close()
}

describe('a database from before salaries', () => {
  beforeEach(async () => {
    db.close()
    await requestDone(indexedDB.deleteDatabase(db.name))
    await storeOfFirstSchema()
  })

  it('opens with its subscriptions and rate, and no salary yet', async () => {
    await db.open()

    expect(await allRecords()).toEqual({ subscriptions: [netflix], dollarRates: [rate], salaries: [] })
  })
})

describe('a database the app cannot upgrade', () => {
  silenceRenderErrors()

  beforeEach(async () => {
    db.close()
    await requestDone(indexedDB.deleteDatabase(db.name))
    await storeWithSubscriptionsKeyedDifferently()
  })

  it('shows the recovery screen', async () => {
    expect(await openAppAt(HOME_HASH)).toBeVisible()
  })

  it('exports every stored row as it is, read straight from the phone', async () => {
    const share = stubShare()

    await openAppAt(HOME_HASH)
    fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))

    const { data } = await sharedArchive(share)

    expect(data.subscriptions).toEqual(SUBSCRIPTION_ROWS)
    expect(data.dollarRates).toEqual([rate])
    expect(data.salaries).toEqual([])
  })

  it('leaves the database at the version on the phone', async () => {
    const share = stubShare()

    await openAppAt(HOME_HASH)
    fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))
    await sharedArchive(share)

    const request = indexedDB.open(db.name)

    await requestDone(request)
    expect(request.result.version).toBe(STORED_VERSION_OF_FIRST_SCHEMA)
    request.result.close()
  })
})
