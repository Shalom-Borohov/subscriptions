import { IonApp } from '@ionic/react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setDollarRate } from '../../src/data/ratesRepo'
import { RecordsProvider } from '../../src/data/RecordsProvider'
import { allRecords } from '../../src/data/recordsContext'
import { holdKeyboard } from '../../src/components/keyboardHold'
import { NewSubscriptionSheet } from '../../src/pages/home/NewSubscriptionSheet'
import { freezeDate } from '../helpers/clock'
import { focusedTextField } from '../helpers/keyboard'
import { resetDb } from '../helpers/db'
import { dollarRate, monthlyTerms, yearlyTerms } from '../helpers/records'
import { SAMPLE_NOW } from '../helpers/sampleYear'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

function openSheet() {
  const onSaved = vi.fn()

  render(
    <IonApp>
      <RecordsProvider>
        <NewSubscriptionSheet isOpen onClose={() => {}} onSaved={onSaved} />
      </RecordsProvider>
    </IonApp>,
  )

  return onSaved
}

const nameField = () => screen.findByLabelText('שם')

const priceField = () => screen.getByLabelText('מחיר')

const saveButton = () => screen.getByRole('button', { name: 'שמירה' })

async function typeNameAndPrice(name: string, price: string) {
  fireEvent.change(await nameField(), { target: { value: name } })
  fireEvent.change(priceField(), { target: { value: price } })
}

describe('the new subscription sheet', () => {
  it('shows only the name, the price and the two switches until עוד פרטים opens', async () => {
    openSheet()

    expect(await nameField()).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '₪' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'כל חודש' })).toBeChecked()
    expect(screen.queryByLabelText('יום חיוב')).not.toBeInTheDocument()

    const more = screen.getByRole('button', { name: /עוד פרטים/ })

    expect(more).toHaveTextContent('חודש התחלה')
    fireEvent.click(more)

    expect(screen.getByLabelText('יום חיוב')).toBeInTheDocument()
    expect(screen.getByLabelText('חודש התחלה')).toHaveValue('2026-11')
  })

  it('keeps שמירה disabled until there is a name and a price above zero', async () => {
    openSheet()

    fireEvent.change(await nameField(), { target: { value: 'Netflix' } })
    expect(saveButton()).toBeDisabled()

    fireEvent.change(priceField(), { target: { value: '0' } })
    expect(saveButton()).toBeDisabled()

    fireEvent.change(priceField(), { target: { value: '54.90' } })
    expect(saveButton()).toBeEnabled()
  })

  it('moves from the name to the price with the return key', async () => {
    openSheet()

    const name = await nameField()

    expect(name).toHaveAttribute('enterkeyhint', 'next')
    fireEvent.keyDown(name, { key: 'Enter' })
    expect(priceField()).toHaveFocus()
  })

  it('saves a monthly subscription that starts this month and tells home its name', async () => {
    const onSaved = openSheet()

    await typeNameAndPrice('Netflix', '54.90')
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('Netflix'))

    const [stored] = (await allRecords()).subscriptions

    expect(stored).toMatchObject({ name: 'Netflix', terms: [monthlyTerms('2026-11', 5490)] })
  })

  it('shows the renewal month on כל שנה, preset to the start month, and saves it', async () => {
    const onSaved = openSheet()

    await typeNameAndPrice('ביטוח דירה', '948')
    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))

    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('11')
    expect(screen.queryByLabelText('יום חיוב')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('חודש החידוש'), { target: { value: '3' } })
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect((await allRecords()).subscriptions[0]).toMatchObject({
      terms: [yearlyTerms('2026-11', 94800)],
      renewalMonth: 3,
    })
  })

  it('moves the renewal month with the start month until the owner picks it', async () => {
    openSheet()

    await typeNameAndPrice('ביטוח דירה', '948')
    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))
    fireEvent.click(screen.getByRole('button', { name: /עוד פרטים/ }))
    fireEvent.change(screen.getByLabelText('חודש התחלה'), { target: { value: '2026-05' } })

    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('5')

    fireEvent.change(screen.getByLabelText('חודש החידוש'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('חודש התחלה'), { target: { value: '2026-07' } })

    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('3')
  })

  it('saves the details and the start month from עוד פרטים', async () => {
    const onSaved = openSheet()

    await typeNameAndPrice('Netflix', '46.90')
    fireEvent.click(screen.getByRole('button', { name: /עוד פרטים/ }))
    fireEvent.change(screen.getByLabelText('חודש התחלה'), { target: { value: '2024-03' } })
    fireEvent.change(screen.getByLabelText('יום חיוב'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('קטגוריה'), { target: { value: 'בידור' } })
    fireEvent.change(screen.getByLabelText('אמצעי תשלום'), { target: { value: 'ויזה 4821' } })
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect((await allRecords()).subscriptions[0]).toMatchObject({
      terms: [monthlyTerms('2024-03', 4690)],
      periods: [{ startMonth: '2024-03' }],
      billingDay: 3,
      category: 'בידור',
      paidWith: 'ויזה 4821',
    })
  })

  it('asks for the dollar rate with the first dollar price and saves both', async () => {
    const onSaved = openSheet()

    await typeNameAndPrice('Claude', '20')
    fireEvent.click(screen.getByRole('radio', { name: '$' }))

    expect(saveButton()).toBeDisabled()
    fireEvent.change(screen.getByLabelText('שער הדולר'), { target: { value: '3.7' } })
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalled())

    const { subscriptions, dollarRates } = await allRecords()

    expect(subscriptions[0].terms).toEqual([monthlyTerms('2026-11', 2000, 'USD')])
    expect(dollarRates).toEqual([dollarRate('2026-11', 3.7)])
  })

  it('says how to write a price it cannot read once the field is left, until it can read it', async () => {
    openSheet()

    await nameField()

    const price = priceField()

    fireEvent.change(price, { target: { value: '5.999' } })
    expect(screen.queryByText('מחיר במספרים, למשל 54.90')).not.toBeInTheDocument()

    fireEvent.blur(price)
    expect(price).toHaveAccessibleDescription('מחיר במספרים, למשל 54.90')
    expect(price).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(price, { target: { value: '5.99' } })
    expect(screen.queryByText('מחיר במספרים, למשל 54.90')).not.toBeInTheDocument()
    expect(price).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('says how to write a dollar rate it cannot read once the field is left', async () => {
    openSheet()

    await typeNameAndPrice('Claude', '20')
    fireEvent.click(screen.getByRole('radio', { name: '$' }))

    const rate = screen.getByLabelText('שער הדולר')

    fireEvent.change(rate, { target: { value: 'שלושה' } })
    fireEvent.blur(rate)

    expect(rate).toHaveAccessibleDescription(/שער במספרים, למשל 3.7/)
    expect(rate).toHaveAttribute('aria-invalid', 'true')
  })

  it('starts the name with the letters typed while the sheet rose', async () => {
    holdKeyboard()
    focusedTextField().value = 'Net'
    openSheet()

    await waitFor(async () => expect(await nameField()).toHaveValue('Net'))
    expect(await nameField()).toHaveFocus()
  })

  it('keeps the keyboard from correcting or filling in a brand name', async () => {
    openSheet()

    const name = await nameField()

    expect(name).toHaveAttribute('autocomplete', 'off')
    expect(name).toHaveAttribute('autocorrect', 'off')
    expect(name).toHaveAttribute('autocapitalize', 'off')
    expect(name).toHaveAttribute('spellcheck', 'false')
    expect(name).toHaveAttribute('maxlength', '80')
    expect(priceField()).toHaveAttribute('autocomplete', 'off')
  })

  it('asks for no rate once there is one', async () => {
    await setDollarRate(dollarRate('2026-01', 3.7))
    openSheet()

    await typeNameAndPrice('Claude', '20')
    fireEvent.click(screen.getByRole('radio', { name: '$' }))

    expect(screen.queryByLabelText('שער הדולר')).not.toBeInTheDocument()
    await waitFor(() => expect(saveButton()).toBeEnabled())
  })
})
