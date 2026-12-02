import { Amount } from '../../components/Amount'
import { ChevronIcon } from '../../components/icons'
import { ShareBar } from '../../components/ShareBar'
import { COMMON_COPY } from '../../copy/common'
import { percentText, perMonthText, perYearText } from '../../copy/formats'
import type { HomeEntry } from '../../domain/homeList'
import type { Spread } from '../../domain/money'
import type { BarPiece } from '../../domain/shares'
import { HOME_COPY } from './copy'
import { SalaryLine } from './SalaryLine'

type MonthSummaryProps = {
  entries: HomeEntry[]
  pieces: BarPiece[]
  total: Spread
  salaryInMinorUnits: number | undefined
  onOpenHistory: () => void
  onOpenSettings: () => void
}

const barPiecesOf = (pieces: BarPiece[]) =>
  pieces.map(({ subscriptionId, subscriptionName, share, shade }) => ({
    key: subscriptionId,
    name: subscriptionName,
    share,
    shadeClass: `shade-${shade}`,
  }))

export function MonthSummary({
  entries,
  pieces,
  total,
  salaryInMinorUnits,
  onOpenHistory,
  onOpenSettings,
}: MonthSummaryProps) {
  const barPieces = barPiecesOf(pieces)
  const barLabel = HOME_COPY.barLabel(barPieces.map(({ name, share }) => HOME_COPY.barShare(name, percentText(share))))

  return (
    <section className="month-summary">
      <p className="total-line">
        <Amount text={perMonthText(total)} className="total-amount" />
        <span className="total-per-month">{COMMON_COPY.perMonth}</span>
      </p>
      <ShareBar pieces={barPieces} label={barLabel} className="home-bar" />
      <button type="button" className="quiet-line" onClick={onOpenHistory}>
        <span>
          {COMMON_COPY.subscriptionCount(entries.length)}
          {COMMON_COPY.separator}
          <Amount text={perYearText(total)} /> {COMMON_COPY.perYear}
          <span className="visually-hidden">{HOME_COPY.leadsTo(COMMON_COPY.spendingOverTime)}</span>
        </span>
        <span className="chevron-icon">
          <ChevronIcon />
        </span>
      </button>
      {salaryInMinorUnits !== undefined && (
        <SalaryLine total={total} salaryInMinorUnits={salaryInMinorUnits} onOpenSettings={onOpenSettings} />
      )}
    </section>
  )
}
