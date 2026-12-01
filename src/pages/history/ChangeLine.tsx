import { Amount } from '../../components/Amount'
import { COMMON_COPY, SINGLE } from '../../copy/common'
import { priceText } from '../../copy/formats'
import type { HistoryMonth } from '../../domain/history'
import type { MonthChange } from '../../domain/monthChanges'
import { HISTORY_COPY } from './copy'

function ChangeText({ change }: { change: MonthChange }) {
  if (change.kind === 'rateChanged') {
    return <>{HISTORY_COPY.rateChanged}</>
  }

  if (change.kind !== 'priceChanged') {
    const words = change.kind === 'added' ? COMMON_COPY.added : HISTORY_COPY.ended

    return <>{words(change.subscriptionName)}</>
  }

  const { from, to, subscriptionName } = change

  if (from.currency !== to.currency || from.cycle !== to.cycle) {
    return <>{HISTORY_COPY.priceChanged(subscriptionName)}</>
  }

  const difference = to.amountInMinorUnits - from.amountInMinorUnits
  const words = difference > 0 ? HISTORY_COPY.wentUp(subscriptionName) : HISTORY_COPY.wentDown(subscriptionName)

  return (
    <>
      {words}
      <Amount text={priceText(Math.abs(difference), to.currency)} />
    </>
  )
}

function EndedText({ includesEnded }: Pick<HistoryMonth, 'includesEnded'>) {
  const [first, ...others] = includesEnded

  return (
    <>
      {others.length === 0
        ? HISTORY_COPY.includesEnded(first.name)
        : HISTORY_COPY.includesEndedMany(first.name, others.length)}
    </>
  )
}

export function ChangeLine({ changes, includesEnded }: Pick<HistoryMonth, 'changes' | 'includesEnded'>) {
  const [largest] = changes
  const otherCount = changes.length - SINGLE

  if (!largest && includesEnded.length === 0) {
    return null
  }

  return (
    <span className="month-change">
      <span className="month-change-text">
        {includesEnded.length > 0 && <EndedText includesEnded={includesEnded} />}
        {includesEnded.length > 0 && largest && COMMON_COPY.separator}
        {largest && <ChangeText change={largest} />}
      </span>
      {otherCount > 0 && <span className="month-change-more">&nbsp;{HISTORY_COPY.andMore(otherCount)}</span>}
    </span>
  )
}
