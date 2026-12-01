import { Fragment } from 'react'
import { Amount } from '../../components/Amount'
import { COMMON_COPY } from '../../copy/common'
import type { LinePart } from './rowParts'

type SubscriptionRowProps = {
  name: string
  dotClass: string
  line: LinePart[]
  amount: string
  isAmountSoft?: boolean
  onTap: () => void
}

function LinePartText({ part }: { part: LinePart }) {
  if (part.kind === 'words') {
    return part.text
  }

  return (
    <>
      <Amount text={part.text} />
      {part.suffix && ` ${part.suffix}`}
    </>
  )
}

export function SubscriptionRow({ name, dotClass, line, amount, isAmountSoft, onTap }: SubscriptionRowProps) {
  return (
    <li>
      <button type="button" className="list-row subscription-row" onClick={onTap}>
        <span className={`share-dot ${dotClass}`} aria-hidden="true" />
        <span className="row-text">
          <span className="row-name">
            <bdi>{name}</bdi>
          </span>
          <span className="row-line">
            {line.map((part, place) => (
              <Fragment key={place}>
                {place > 0 && COMMON_COPY.separator}
                <LinePartText part={part} />
              </Fragment>
            ))}
          </span>
        </span>
        <Amount text={amount} className={isAmountSoft ? 'row-amount is-soft' : 'row-amount'} />
      </button>
    </li>
  )
}
