import { ChoiceGroup } from '../../components/ChoiceGroup'
import { MonthField } from '../../components/MonthField'
import { COMMON_COPY } from '../../copy/common'
import type { MonthKey } from '../../domain/month'
import { HOME_COPY } from './copy'

const RUN_STATES = ['running', 'ended'] as const

type RunState = (typeof RUN_STATES)[number]

const RUN_STATE_LABELS: Record<RunState, string> = {
  running: HOME_COPY.running,
  ended: HOME_COPY.ended,
}

type EndFieldsProps = {
  isEnded: boolean
  lastMonth: MonthKey
  presetLastMonth: MonthKey
  onEndedChange: (isEnded: boolean) => void
  onLastMonthChange: (month: MonthKey) => void
}

export function EndFields({ isEnded, lastMonth, presetLastMonth, onEndedChange, onLastMonthChange }: EndFieldsProps) {
  return (
    <>
      <ChoiceGroup
        label={HOME_COPY.subscriptionState}
        choices={RUN_STATES}
        chosen={isEnded ? 'ended' : 'running'}
        labelOf={(state) => RUN_STATE_LABELS[state]}
        onChoose={(state) => onEndedChange(state === 'ended')}
      />
      {isEnded && (
        <MonthField
          label={COMMON_COPY.lastMonth}
          month={lastMonth}
          defaultMonth={presetLastMonth}
          onChange={onLastMonthChange}
        />
      )}
    </>
  )
}
