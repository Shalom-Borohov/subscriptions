import type { KeyboardEvent, ReactNode } from 'react'
import './ChoiceGroup.css'

type ChoiceGroupProps<Choice extends string> = {
  label: string
  className?: string
  choices: readonly Choice[]
  chosen: Choice | undefined
  labelOf: (choice: Choice) => ReactNode
  onChoose: (choice: Choice) => void
}

const RADIO_SELECTOR = '[role="radio"]'

const IN_TAB_ORDER = 0

const OUT_OF_TAB_ORDER = -1

const NEXT = 1

const PREVIOUS = -1

const STEP_BY_ARROW_IN_RTL: Partial<Record<string, number>> = {
  ArrowLeft: NEXT,
  ArrowDown: NEXT,
  ArrowRight: PREVIOUS,
  ArrowUp: PREVIOUS,
}

export function ChoiceGroup<Choice extends string>({
  label,
  className,
  choices,
  chosen,
  labelOf,
  onChoose,
}: ChoiceGroupProps<Choice>) {
  const focusedChoice = chosen ?? choices[0]

  function moveWithArrow(event: KeyboardEvent<HTMLButtonElement>, place: number) {
    const step = STEP_BY_ARROW_IN_RTL[event.key]

    if (step === undefined) {
      return
    }

    event.preventDefault()

    const nextPlace = (place + step + choices.length) % choices.length
    const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(RADIO_SELECTOR)

    onChoose(choices[nextPlace])
    radios?.item(nextPlace).focus()
  }

  return (
    <div className={className ? `choice-group ${className}` : 'choice-group'} role="radiogroup" aria-label={label}>
      <div className="choice-group-track">
        {choices.map((choice, place) => (
          <button
            key={choice}
            type="button"
            className="choice"
            role="radio"
            aria-checked={choice === chosen}
            tabIndex={choice === focusedChoice ? IN_TAB_ORDER : OUT_OF_TAB_ORDER}
            onClick={() => onChoose(choice)}
            onKeyDown={(event) => moveWithArrow(event, place)}
          >
            {labelOf(choice)}
          </button>
        ))}
      </div>
    </div>
  )
}
