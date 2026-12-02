import { type InputHTMLAttributes, type KeyboardEvent, useState } from 'react'
import { NO_AUTOCOMPLETE } from '../../components/inputHints'
import { isSubmittingReturn } from '../../components/returnKey'
import { useAction } from '../../components/useAction'
import { useFormatCheck } from '../../components/useFormatCheck'
import { useMessageToast } from '../../components/useMessageToast'

const DONE_ENTER_KEY_HINT = 'done'

type AmountEntryProps = {
  label: string
  keyboard: InputHTMLAttributes<HTMLInputElement>['inputMode']
  saveLabel: string
  formatHint: string
  savedMessage: string
  parse: (text: string) => number | undefined
  onSave: (amount: number) => Promise<unknown>
}

export function AmountEntry({ label, keyboard, saveLabel, formatHint, savedMessage, parse, onSave }: AmountEntryProps) {
  const run = useAction()
  const toast = useMessageToast()
  const [typed, setTyped] = useState('')
  const formatCheck = useFormatCheck((text) => parse(text) !== undefined)
  const amount = parse(typed)

  function changeTyped(text: string) {
    formatCheck.clearWhenReadable(text)
    setTyped(text)
  }

  function saveOnReturn(event: KeyboardEvent<HTMLInputElement>) {
    if (isSubmittingReturn(event.nativeEvent)) {
      event.preventDefault()
      save()
    }
  }

  function save() {
    if (amount === undefined) {
      return
    }

    run(
      () => onSave(amount),
      () => {
        setTyped('')
        void toast(savedMessage)
      },
    )
  }

  return (
    <>
      <div className="form-field">
        <label className="form-field">
          <span className="field-label">{label}</span>
          <input
            className="field"
            inputMode={keyboard}
            autoComplete={NO_AUTOCOMPLETE}
            enterKeyHint={DONE_ENTER_KEY_HINT}
            dir="ltr"
            value={typed}
            aria-invalid={formatCheck.isProblemShown}
            aria-describedby={formatCheck.isProblemShown ? formatCheck.problemId : undefined}
            onChange={(event) => changeTyped(event.target.value)}
            onBlur={(event) => formatCheck.checkOnLeave(event.target.value)}
            onKeyDown={saveOnReturn}
          />
        </label>
        {formatCheck.isProblemShown && (
          <span id={formatCheck.problemId} className="field-hint field-problem">
            {formatHint}
          </span>
        )}
      </div>
      <button type="button" className="quiet-button settings-action" disabled={amount === undefined} onClick={save}>
        {saveLabel}
      </button>
    </>
  )
}
