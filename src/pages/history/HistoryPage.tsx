import { IonContent, IonPage } from '@ionic/react'
import { Amount } from '../../components/Amount'
import { BackHeader } from '../../components/BackHeader'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { perMonthText } from '../../copy/formats'
import { useRecords } from '../../data/hooks'
import { averagePerMonth, type HistoryYear, historyYears } from '../../domain/history'
import { monthOf } from '../../domain/month'
import { HOME_PATH } from '../../navigation/paths'
import { HISTORY_COPY } from './copy'
import { MonthRow } from './MonthRow'
import './history.css'

function YearSummary({ year }: { year: HistoryYear }) {
  return (
    <section className="year-summary">
      <h1 className="year-total-line">
        <Amount className="year-total" text={perMonthText(year.total)} />
        <span className="year-label">{HISTORY_COPY.inYear(year.year)}</span>
      </h1>
      <p className="average-line">
        {HISTORY_COPY.average} <Amount text={perMonthText(averagePerMonth(year))} /> {HISTORY_COPY.perMonth}
      </p>
    </section>
  )
}

function EarlierYearHeading({ year }: { year: HistoryYear }) {
  return (
    <h2 className="section-heading earlier-year">
      <span>{year.year}</span> <Amount text={perMonthText(year.total)} />
    </h2>
  )
}

function YearMonths({ year, largestTwelfths, thisMonth }: { year: HistoryYear; largestTwelfths: number; thisMonth: string }) {
  return (
    <ul className="panel month-list" aria-label={HISTORY_COPY.yearMonths(year.year)}>
      {year.months.map((historyMonth) => (
        <MonthRow
          key={historyMonth.month}
          historyMonth={historyMonth}
          largestTwelfths={largestTwelfths}
          isThisMonth={historyMonth.month === thisMonth}
        />
      ))}
    </ul>
  )
}

function HistoryBody() {
  const records = useRecords()
  const thisMonth = monthOf(useToday())

  if (!records) {
    return null
  }

  const years = historyYears(records.subscriptions, records.dollarRates, thisMonth)
  const [thisYear, ...earlierYears] = years

  if (!thisYear) {
    return <p className="empty-note">{HISTORY_COPY.empty}</p>
  }

  const largestTwelfths = Math.max(...years.flatMap(({ months }) => months.map(({ total }) => total.twelfths)))

  return (
    <>
      <YearSummary year={thisYear} />
      <YearMonths year={thisYear} largestTwelfths={largestTwelfths} thisMonth={thisMonth} />
      {earlierYears.map((year) => (
        <section key={year.year}>
          <EarlierYearHeading year={year} />
          <YearMonths year={year} largestTwelfths={largestTwelfths} thisMonth={thisMonth} />
        </section>
      ))}
    </>
  )
}

export function HistoryPage() {
  return (
    <IonPage>
      <BackHeader backPath={HOME_PATH} backText={COMMON_COPY.appName} />
      <IonContent>
        <div className="page-body history-body">
          <HistoryBody />
        </div>
      </IonContent>
    </IonPage>
  )
}
