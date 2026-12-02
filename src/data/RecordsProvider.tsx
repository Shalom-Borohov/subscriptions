import { useLiveQuery } from 'dexie-react-hooks'
import { type ReactNode, useMemo } from 'react'
import { readDollarRates, readSalaries, readSubscriptions, RecordsContext } from './recordsContext'

export function RecordsProvider({ children }: { children: ReactNode }) {
  const subscriptions = useLiveQuery(readSubscriptions)
  const dollarRates = useLiveQuery(readDollarRates)
  const salaries = useLiveQuery(readSalaries)

  const records = useMemo(
    () => (subscriptions && dollarRates && salaries ? { subscriptions, dollarRates, salaries } : undefined),
    [subscriptions, dollarRates, salaries],
  )

  return <RecordsContext value={records}>{children}</RecordsContext>
}
