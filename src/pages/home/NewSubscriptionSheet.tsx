import { IonContent } from '@ionic/react'
import { type KeyboardEvent, useRef, useState } from 'react'
import { ChevronIcon } from '../../components/icons'
import { DetailsFields, type DetailsDraft } from '../../components/DetailsFields'
import { handKeyboardTo } from '../../components/keyboardHold'
import { BRAND_NAME_INPUT } from '../../components/inputHints'
import { isSubmittingReturn } from '../../components/returnKey'
import { SheetHeader } from '../../components/SheetHeader'
import { SheetModal } from '../../components/SheetModal'
import { TermsFields } from '../../components/TermsFields'
import {
  emptyTermsDraft,
  firstRateOfDraft,
  hasDollarRate,
  isDraftReady,
  renewalMonthOfDraft,
  type TermsDraft,
  termsOfDraft,
} from '../../components/termsDraft'
import { useAction } from '../../components/useAction'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { addSubscription } from '../../data/subscriptionsRepo'
import { categoryChoices, paidWithChoices } from '../../domain/categories'
import { type MonthKey, monthNumber, monthOf } from '../../domain/month'
import { pastEndMonth } from '../../domain/periods'
import { HOME_COPY } from './copy'
import { EndFields } from './EndFields'
import './newSubscription.css'

type NewSubscriptionSheetProps = {
  isOpen: boolean
  onClose: () => void
  onSaved: (name: string, isEnded: boolean) => void
}

const NEXT_ENTER_KEY_HINT = 'next'

const NO_NAME = ''

const emptyDetails = (startMonth: string): DetailsDraft => ({
  startMonth,
  billingDay: undefined,
  category: '',
  paidWith: '',
  note: '',
})

type NewSubscriptionFormProps = Omit<NewSubscriptionSheetProps, 'isOpen'> & {
  nameRef: React.RefObject<HTMLInputElement | null>
  name: string
  onNameChange: (name: string) => void
}

function NewSubscriptionForm({ onClose, onSaved, nameRef, name, onNameChange }: NewSubscriptionFormProps) {
  const thisMonth = monthOf(useToday())
  const records = useRecords()
  const run = useAction()
  const priceRef = useRef<HTMLInputElement>(null)
  const [terms, setTerms] = useState<TermsDraft>(() => emptyTermsDraft(monthNumber(thisMonth)))
  const [details, setDetails] = useState(() => emptyDetails(thisMonth))
  const [isMoreOpen, setMoreOpen] = useState(false)
  const [isRenewalPicked, setRenewalPicked] = useState(false)
  const [isEnded, setEnded] = useState(false)
  const [pickedLastMonth, setPickedLastMonth] = useState<MonthKey>()
  const [isSaving, setSaving] = useState(false)
  const subscriptions = records?.subscriptions ?? []
  const hasRate = hasDollarRate(records)
  const canSave = name.trim() !== '' && isDraftReady(terms, hasRate, details.startMonth) && !isSaving

  const presetLastMonth = pastEndMonth(
    { cycle: terms.cycle, renewalMonth: renewalMonthOfDraft(terms), startMonth: details.startMonth },
    thisMonth,
  )

  const lastMonth = pickedLastMonth ?? presetLastMonth

  function changeTerms(changed: TermsDraft) {
    if (changed.renewalMonth !== terms.renewalMonth) {
      setRenewalPicked(true)
    }

    setTerms(changed)
  }

  function changeDetails(changed: DetailsDraft) {
    if (changed.startMonth !== details.startMonth && !isRenewalPicked) {
      setTerms({ ...terms, renewalMonth: monthNumber(changed.startMonth) })
    }

    if (pickedLastMonth && pickedLastMonth < changed.startMonth) {
      setPickedLastMonth(changed.startMonth)
    }

    setDetails(changed)
  }

  function changeLastMonth(month: MonthKey) {
    setPickedLastMonth(month)

    if (month < details.startMonth) {
      changeDetails({ ...details, startMonth: month })
    }
  }

  function moveToPrice(event: KeyboardEvent<HTMLInputElement>) {
    if (isSubmittingReturn(event.nativeEvent)) {
      event.preventDefault()
      priceRef.current?.focus()
    }
  }

  function save() {
    const savedTerms = termsOfDraft(terms, details.startMonth)

    if (!savedTerms) {
      return
    }

    setSaving(true)
    run(
      () =>
        addSubscription(
          {
            name,
            terms: savedTerms,
            renewalMonth: renewalMonthOfDraft(terms),
            billingDay: details.billingDay,
            category: details.category,
            paidWith: details.paidWith,
            note: details.note,
            endMonth: isEnded ? lastMonth : undefined,
          },
          firstRateOfDraft(terms, hasRate, thisMonth),
        ),
      () => onSaved(name.trim(), isEnded),
      () => setSaving(false),
    )
  }

  return (
    <>
      <SheetHeader title={HOME_COPY.newSubscription} start={{ text: COMMON_COPY.cancel, onTap: onClose }} />
      <IonContent>
        <div className="sheet-body new-subscription-body">
          <label className="form-field">
            <span className="field-label">{COMMON_COPY.name}</span>
            <input
              ref={nameRef}
              className="field name-field"
              dir="auto"
              enterKeyHint={NEXT_ENTER_KEY_HINT}
              {...BRAND_NAME_INPUT}
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              onKeyDown={moveToPrice}
            />
          </label>
          <TermsFields draft={terms} hasRate={hasRate} priceRef={priceRef} onChange={changeTerms} />
          <button
            type="button"
            className="more-row"
            aria-expanded={isMoreOpen}
            onClick={() => setMoreOpen(!isMoreOpen)}
          >
            <span className="row-text">
              <span className="row-name">{HOME_COPY.moreDetails}</span>
              <span className="row-line">{HOME_COPY.moreDetailsLine}</span>
            </span>
            <span className="more-chevron">
              <ChevronIcon />
            </span>
          </button>
          {isMoreOpen && (
            <DetailsFields
              draft={details}
              defaultStartMonth={thisMonth}
              afterStartMonth={
                <EndFields
                  isEnded={isEnded}
                  lastMonth={lastMonth}
                  presetLastMonth={presetLastMonth}
                  onEndedChange={setEnded}
                  onLastMonthChange={changeLastMonth}
                />
              }
              categoryChoices={categoryChoices(subscriptions)}
              paidWithChoices={paidWithChoices(subscriptions)}
              onChange={changeDetails}
            />
          )}
          <button type="button" className="primary-button" disabled={!canSave} onClick={save}>
            {COMMON_COPY.save}
          </button>
        </div>
      </IonContent>
    </>
  )
}

export function NewSubscriptionSheet({ isOpen, onClose, onSaved }: NewSubscriptionSheetProps) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(NO_NAME)

  function takeTypedLetters() {
    const typedWhileRising = handKeyboardTo(nameRef.current)

    if (typedWhileRising) {
      setName(typedWhileRising)
    }
  }

  function closed() {
    setName(NO_NAME)
    onClose()
  }

  return (
    <SheetModal
      name={HOME_COPY.newSubscription}
      isOpen={isOpen}
      backdropDismiss={false}
      onDidPresent={takeTypedLetters}
      onDidDismiss={closed}
    >
      <NewSubscriptionForm nameRef={nameRef} name={name} onNameChange={setName} onClose={onClose} onSaved={onSaved} />
    </SheetModal>
  )
}
