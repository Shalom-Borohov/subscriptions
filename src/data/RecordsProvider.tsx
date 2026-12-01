import { useLiveQuery } from 'dexie-react-hooks'
import { type ReactNode, useMemo } from 'react'
import { readDollarRates, readSubscriptions, RecordsContext } from './recordsContext'

export function RecordsProvider({ children }: { children: ReactNode }) {
  const subscriptions = useLiveQuery(readSubscriptions)
  const dollarRates = useLiveQuery(readDollarRates)

  const records = useMemo(
    () => (subscriptions && dollarRates ? { subscriptions, dollarRates } : undefined),
    [subscriptions, dollarRates],
  )

  return <RecordsContext value={records}>{children}</RecordsContext>
}
