import { Amount } from '../../components/Amount'
import { ChevronIcon } from '../../components/icons'
import { COMMON_COPY } from '../../copy/common'
import { percentText, withApproximate } from '../../copy/formats'
import { shareOfSalary, type Spread } from '../../domain/money'
import { HOME_COPY } from './copy'

type SalaryLineProps = {
  total: Spread
  salaryInMinorUnits: number
  onOpenSettings: () => void
}

export function SalaryLine({ total, salaryInMinorUnits, onOpenSettings }: SalaryLineProps) {
  const shareText = withApproximate(percentText(shareOfSalary(total, salaryInMinorUnits)), total.isApproximate)

  return (
    <button type="button" className="quiet-line" onClick={onOpenSettings}>
      <span>
        <span className="visually-hidden">{HOME_COPY.subscriptionsAre}</span> <Amount text={shareText} />{' '}
        {HOME_COPY.ofSalary}
        <span className="visually-hidden">{HOME_COPY.leadsTo(COMMON_COPY.settings)}</span>
      </span>
      <span className="chevron-icon">
        <ChevronIcon />
      </span>
    </button>
  )
}
