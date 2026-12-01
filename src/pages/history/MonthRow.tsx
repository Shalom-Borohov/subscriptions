import type { CSSProperties } from 'react'
import { Amount } from '../../components/Amount'
import { monthNameText, perMonthText } from '../../copy/formats'
import type { HistoryMonth } from '../../domain/history'
import { ChangeLine } from './ChangeLine'

type MonthRowProps = {
  historyMonth: HistoryMonth
  largestTwelfths: number
  isThisMonth: boolean
}

type BarStyle = CSSProperties & { '--month-share': string }

const PERCENT = 100

const NO_SHARE = 0

export function MonthRow({ historyMonth, largestTwelfths, isThisMonth }: MonthRowProps) {
  const { month, total, changes, includesEnded } = historyMonth
  const share = largestTwelfths > NO_SHARE ? (total.twelfths / largestTwelfths) * PERCENT : NO_SHARE
  const barStyle: BarStyle = { '--month-share': `${share}%` }

  return (
    <li className="month-row">
      <span className="month-block">
        <span className="month-name">{monthNameText(month)}</span>
        <ChangeLine changes={changes} includesEnded={includesEnded} />
      </span>
      <span className="bar-track" aria-hidden="true">
        <span className={isThisMonth ? 'month-bar this-month-bar' : 'month-bar'} style={barStyle} />
      </span>
      <Amount className="month-amount" text={perMonthText(total)} />
    </li>
  )
}
