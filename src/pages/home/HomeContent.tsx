import { useIonRouter } from '@ionic/react'
import { ChoiceGroup } from '../../components/ChoiceGroup'
import { ChevronIcon } from '../../components/icons'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { salaryInMonth } from '../../domain/cost'
import { historyYears } from '../../domain/history'
import { endedSubscriptions, homeBar, homeEntries, homeTotal, LIST_ORDERS, type ListOrder } from '../../domain/homeList'
import { monthOf } from '../../domain/month'
import type { Records } from '../../domain/types'
import { ENDED_PATH, HISTORY_PATH, SETTINGS_PATH, subscriptionPath } from '../../navigation/paths'
import { HOME_COPY } from './copy'
import { HomeRows } from './HomeRows'
import { MonthSummary } from './MonthSummary'
import { useListOrder } from './useListOrder'

const ORDER_LABELS: Record<ListOrder, string> = {
  date: HOME_COPY.byDate,
  price: HOME_COPY.byPrice,
}

function QuietLink({ text, count, onTap }: { text: string; count?: number; onTap: () => void }) {
  return (
    <button type="button" className="quiet-line home-quiet-link" onClick={onTap}>
      <span>{text}</span>
      <span className="home-quiet-end">
        {count}
        <span className="chevron-icon">
          <ChevronIcon />
        </span>
      </span>
    </button>
  )
}

export function HomeContent({ records }: { records: Records }) {
  const { subscriptions, dollarRates, salaries } = records
  const router = useIonRouter()
  const today = useToday()
  const [order, chooseOrder] = useListOrder()
  const entries = homeEntries(subscriptions, today, dollarRates)
  const endedCount = endedSubscriptions(subscriptions).length
  const isAnyRunning = entries.some(({ startsIn }) => startsIn === undefined)
  const shownOrder = isAnyRunning ? order : 'date'

  const endedLink = endedCount > 0 && (
    <QuietLink text={HOME_COPY.endedSubscriptions} count={endedCount} onTap={() => router.push(ENDED_PATH)} />
  )

  const rows = entries.length > 0 && (
    <HomeRows
      label={isAnyRunning ? HOME_COPY.activeSubscriptions : COMMON_COPY.appName}
      entries={entries}
      order={shownOrder}
      today={today}
      rates={dollarRates}
      onOpen={(subscriptionId) => router.push(subscriptionPath(subscriptionId))}
    />
  )

  if (subscriptions.length === 0) {
    return <p className="empty-note">{HOME_COPY.noActiveSubscriptions}</p>
  }

  if (!isAnyRunning) {
    const hasHistory = historyYears(subscriptions, dollarRates, monthOf(today)).length > 0

    return (
      <>
        <p className="empty-note">{HOME_COPY.noActiveSubscriptions}</p>
        {hasHistory && (
          <div className="home-links">
            <QuietLink text={COMMON_COPY.spendingOverTime} onTap={() => router.push(HISTORY_PATH)} />
          </div>
        )}
        {rows}
        <div className="home-links">{endedLink}</div>
      </>
    )
  }

  return (
    <>
      <MonthSummary
        entries={entries}
        pieces={homeBar(subscriptions, today, dollarRates)}
        total={homeTotal(subscriptions, today, dollarRates)}
        salaryInMinorUnits={salaryInMonth(salaries, monthOf(today))}
        onOpenHistory={() => router.push(HISTORY_PATH)}
        onOpenSettings={() => router.push(SETTINGS_PATH)}
      />
      <ChoiceGroup
        className="home-order"
        label={HOME_COPY.listOrder}
        choices={LIST_ORDERS}
        chosen={order}
        labelOf={(choice) => ORDER_LABELS[choice]}
        onChoose={chooseOrder}
      />
      {rows}
      <div className="home-links">{endedLink}</div>
    </>
  )
}
