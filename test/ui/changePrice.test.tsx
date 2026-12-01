import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { allRecords } from '../../src/data/recordsContext'
import type { Subscription } from '../../src/domain/types'
import { subscriptionPath } from '../../src/navigation/paths'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { alertHeader, alertMessage, alertShown, clickAlertButton, modalDismissed, modalShown } from '../helpers/overlays'
import { dollarRate, monthlyTerms, subscription, yearlyTerms } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW, sampleNetflix, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'
import { seedRecords, storedSubscription } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const pricePanel = () => screen.getByRole('region', { name: 'היסטוריית מחיר' })

const saveButton = () => screen.getByRole('button', { name: 'שמירה' })

const storedTerms = async (subscriptionId: string) => (await storedSubscription(subscriptionId))?.terms

async function openChangePrice(shown: Subscription, rates = sampleRates) {
  await seedRecords([shown], rates)
  renderAt(subscriptionPath(shown.id))

  const sheetShown = modalShown()

  fireEvent.click(await screen.findByRole('button', { name: 'שינוי מחיר' }))
  await sheetShown
}

const singlePrice = () =>
  subscription({ name: 'Netflix', terms: [monthlyTerms('2024-03', 4690)], billingDay: 3 })

describe('changing a price', () => {
  it('presets the current price and this month, and says which months it accepts', async () => {
    await openChangePrice(sampleNetflix)

    expect(screen.getByLabelText('מחיר')).toHaveValue('54.90')
    expect(screen.getByRole('radio', { name: '₪' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'כל חודש' })).toBeChecked()
    expect(screen.getByLabelText('החל מחודש')).toHaveValue('2026-11')
    expect(screen.getByText('אפשר מ־מרץ 2024 והלאה')).toBeInTheDocument()
  })

  it('adds a price from a later month and keeps the earlier ones', async () => {
    await openChangePrice(sampleNetflix)

    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '59.90' } })
    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2027-01' } })

    const dismissed = modalDismissed()

    fireEvent.click(saveButton())
    await dismissed

    expect(await storedTerms(sampleNetflix.id)).toEqual([
      monthlyTerms('2024-03', 4690),
      monthlyTerms('2026-08', 5490),
      monthlyTerms('2027-01', 5990),
    ])
    expect(await within(pricePanel()).findByText('מינואר 2027')).toBeInTheDocument()
  })

  it('replaces the price when the change starts in the first month, leaving no history', async () => {
    const netflix = singlePrice()

    await openChangePrice(netflix)

    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '49.90' } })
    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2024-03' } })
    fireEvent.click(saveButton())

    await waitFor(async () => expect(await storedTerms(netflix.id)).toEqual([monthlyTerms('2024-03', 4990)]))
    expect(within(pricePanel()).queryByRole('button', { name: /ממרץ 2024/ })).not.toBeInTheDocument()
  })

  it('keeps a month before the start out of reach', async () => {
    await openChangePrice(singlePrice())

    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2023-01' } })

    expect(screen.getByLabelText('החל מחודש')).toHaveValue('2024-03')
  })

  it('shows the renewal month on כל שנה, preset to the month the change starts in', async () => {
    const netflix = singlePrice()

    await openChangePrice(netflix)

    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))
    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('11')

    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '499' } })
    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2027-02' } })
    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('2')
    fireEvent.click(saveButton())

    await waitFor(async () =>
      expect((await allRecords()).subscriptions[0]).toMatchObject({
        terms: [monthlyTerms('2024-03', 4690), yearlyTerms('2027-02', 49900)],
        renewalMonth: 2,
      }),
    )
  })

  it('keeps a renewal month picked by hand when the month the change starts in moves', async () => {
    await openChangePrice(singlePrice())

    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))
    fireEvent.change(screen.getByLabelText('חודש החידוש'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2027-02' } })

    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('3')
  })

  it('keeps the renewal month of a subscription that is already yearly', async () => {
    const insurance = subscription({
      name: 'ביטוח דירה',
      terms: [yearlyTerms('2026-03', 94800)],
      renewalMonth: 3,
      billingDay: 14,
    })

    await openChangePrice(insurance)

    expect(screen.getByLabelText('חודש החידוש')).toHaveValue('3')

    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '990' } })
    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2027-03' } })

    const dismissed = modalDismissed()

    fireEvent.click(saveButton())
    await dismissed

    const { subscriptions } = await allRecords()

    expect(subscriptions[0].renewalMonth).toBe(3)
    expect(subscriptions[0].terms).toEqual([yearlyTerms('2026-03', 94800), yearlyTerms('2027-03', 99000)])
  })

  it('asks for the dollar rate when switching to $ with no rate yet, and saves both', async () => {
    const netflix = singlePrice()

    await openChangePrice(netflix, [])

    fireEvent.click(screen.getByRole('radio', { name: '$' }))
    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '15' } })
    expect(saveButton()).toBeDisabled()

    fireEvent.change(screen.getByLabelText('שער הדולר'), { target: { value: '3.7' } })
    fireEvent.click(saveButton())

    await waitFor(async () =>
      expect(await storedTerms(netflix.id)).toEqual([monthlyTerms('2024-03', 4690), monthlyTerms('2026-11', 1500, 'USD')]),
    )
    expect((await allRecords()).dollarRates).toEqual([dollarRate('2026-11', 3.7)])
  })
})

describe('removing a price', () => {
  async function askToRemove(rowName: RegExp) {
    await seedRecords(sampleSubscriptions, sampleRates)
    renderAt(subscriptionPath(sampleNetflix.id))

    const questionShown = alertShown()

    fireEvent.click(await screen.findByRole('button', { name: rowName }))
    await questionShown
  }

  it('asks first and names the price that will cover its months', async () => {
    await askToRemove(/מאוגוסט 2026/)

    expect(alertHeader()).toBe(`להסיר את המחיר ${isolated('₪54.90')}?`)
    expect(alertMessage()).toBe(`החודשים שלו יחושבו לפי ${isolated('₪46.90')}.`)

    clickAlertButton('הסרה')

    await waitFor(async () => expect(await storedTerms(sampleNetflix.id)).toEqual([monthlyTerms('2024-03', 4690)]))
  })

  it('lets the next price cover the months of a removed first price', async () => {
    await askToRemove(/ממרץ 2024/)

    expect(alertMessage()).toBe(`החודשים שלו יחושבו לפי ${isolated('₪54.90')}.`)

    clickAlertButton('הסרה')

    await waitFor(async () => expect(await storedTerms(sampleNetflix.id)).toEqual([monthlyTerms('2024-03', 5490)]))
  })

  it('offers no removal while there is only one price', async () => {
    const netflix = singlePrice()

    await seedRecords([netflix])
    renderAt(subscriptionPath(netflix.id))

    expect(await screen.findByText('ממרץ 2024')).toBeInTheDocument()
    expect(within(pricePanel()).getAllByRole('button').map((button) => button.textContent)).toEqual(['שינוי מחיר'])
  })
})
