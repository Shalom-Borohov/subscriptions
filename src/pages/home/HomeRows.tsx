import { type HomeEntry, type ListOrder, orderedEntries } from '../../domain/homeList'
import type { DollarRate } from '../../domain/types'
import { homeRowParts } from './rowParts'
import { SubscriptionRow } from './SubscriptionRow'

const NOT_IN_BAR_DOT = 'shade-other'

type HomeRowsProps = {
  label: string
  entries: HomeEntry[]
  order: ListOrder
  today: string
  rates: readonly DollarRate[]
  onOpen: (subscriptionId: string) => void
}

export function HomeRows({ label, entries, order, today, rates, onOpen }: HomeRowsProps) {
  return (
    <ul className="panel home-rows" aria-label={label}>
      {orderedEntries(entries, order).map((entry) => {
        const { line, amount } = homeRowParts(entry, order, today, rates)

        return (
          <SubscriptionRow
            key={entry.subscription.id}
            name={entry.subscription.name}
            dotClass={entry.piece ? `shade-${entry.piece.shade}` : NOT_IN_BAR_DOT}
            line={line}
            amount={amount}
            onTap={() => onOpen(entry.subscription.id)}
          />
        )
      })}
    </ul>
  )
}
