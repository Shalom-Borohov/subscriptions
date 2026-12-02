import { createContext } from 'react'
import type { Records } from '../domain/types'
import { db } from './db'

export const RecordsContext = createContext<Records | undefined>(undefined)

export const readSubscriptions = () => db.subscriptions.toArray()

export const readDollarRates = () => db.dollarRates.orderBy('fromMonth').toArray()

export const readSalaries = () => db.salaries.orderBy('fromMonth').toArray()

export async function allRecords(): Promise<Records> {
  const [subscriptions, dollarRates, salaries] = await Promise.all([
    readSubscriptions(),
    readDollarRates(),
    readSalaries(),
  ])

  return { subscriptions, dollarRates, salaries }
}
