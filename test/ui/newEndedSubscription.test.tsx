import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { allRecords } from '../../src/data/recordsContext'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { openSheet, saveButton, typeNameAndPrice } from '../helpers/newSubscriptionSheet'
import { modalShown, toastMessages } from '../helpers/overlays'
import { renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW } from '../helpers/sampleYear'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const startMonthField = () => screen.getByLabelText('חודש התחלה')

const lastMonthField = () => screen.getByLabelText('החודש האחרון')

const renewalMonthField = () => screen.getByLabelText('חודש החידוש')

async function openMoreDetails(name: string, price: string) {
  const onSaved = openSheet()

  await typeNameAndPrice(name, price)
  fireEvent.click(screen.getByRole('button', { name: /עוד פרטים/ }))

  return onSaved
}

const chooseEnded = () => fireEvent.click(screen.getByRole('radio', { name: 'הסתיים' }))

const pickMonth = (field: HTMLElement, month: string) => fireEvent.change(field, { target: { value: month } })

const isBefore = (earlier: Element, later: Element) =>
  Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('adding a subscription that already ended', () => {
  it('offers פעיל or הסתיים under the start month, פעיל first', async () => {
    await openMoreDetails('Netflix', '46.90')

    const state = screen.getByRole('radiogroup', { name: 'מצב המנוי' })

    expect(screen.getByRole('radio', { name: 'פעיל' })).toBeChecked()
    expect(screen.queryByLabelText('החודש האחרון')).not.toBeInTheDocument()
    expect(isBefore(startMonthField(), state)).toBe(true)
    expect(isBefore(state, screen.getByLabelText('יום חיוב'))).toBe(true)
  })

  it('presets the last month to last month, never before the start month', async () => {
    await openMoreDetails('Netflix', '46.90')
    chooseEnded()

    expect(lastMonthField()).toHaveValue('2026-11')

    pickMonth(startMonthField(), '2025-11')

    expect(lastMonthField()).toHaveValue('2026-10')
  })

  it('saves the start and the last month and tells home it ended', async () => {
    const onSaved = await openMoreDetails('Netflix', '46.90')

    pickMonth(startMonthField(), '2025-11')
    chooseEnded()
    pickMonth(lastMonthField(), '2026-08')
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('Netflix', true))
    expect((await allRecords()).subscriptions[0].periods).toEqual([{ startMonth: '2025-11', endMonth: '2026-08' }])
  })

  it('saves no end when switched back to פעיל', async () => {
    const onSaved = await openMoreDetails('Netflix', '46.90')

    pickMonth(startMonthField(), '2025-11')
    chooseEnded()
    fireEvent.click(screen.getByRole('radio', { name: 'פעיל' }))
    fireEvent.click(saveButton())

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('Netflix', false))
    expect((await allRecords()).subscriptions[0].periods).toEqual([{ startMonth: '2025-11' }])
  })

  it('keeps the two months in order, whichever was picked last', async () => {
    await openMoreDetails('Netflix', '46.90')
    pickMonth(startMonthField(), '2025-11')
    chooseEnded()
    pickMonth(lastMonthField(), '2026-03')
    pickMonth(startMonthField(), '2026-06')

    expect(lastMonthField()).toHaveValue('2026-06')

    pickMonth(startMonthField(), '2026-01')

    expect(lastMonthField()).toHaveValue('2026-06')

    pickMonth(lastMonthField(), '2025-08')

    expect(startMonthField()).toHaveValue('2025-08')
    expect(lastMonthField()).toHaveValue('2025-08')
  })

  it('moves the start month and an unpicked renewal month back with an earlier last month', async () => {
    await openMoreDetails('ביטוח דירה', '948')
    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))
    chooseEnded()
    pickMonth(lastMonthField(), '2025-08')

    expect(startMonthField()).toHaveValue('2025-08')
    expect(renewalMonthField()).toHaveValue('8')
  })

  it('ends a yearly one before its renewal, following the renewal month until a last month is picked', async () => {
    await openMoreDetails('ביטוח דירה', '948')
    fireEvent.click(screen.getByRole('radio', { name: 'כל שנה' }))
    pickMonth(startMonthField(), '2025-11')
    chooseEnded()

    expect(lastMonthField()).toHaveValue('2026-10')

    fireEvent.change(renewalMonthField(), { target: { value: '3' } })

    expect(lastMonthField()).toHaveValue('2026-02')

    pickMonth(lastMonthField(), '2026-05')
    fireEvent.change(renewalMonthField(), { target: { value: '6' } })

    expect(lastMonthField()).toHaveValue('2026-05')
  })
})

describe('home after adding one that already ended', () => {
  it('says it went to the ended list, leaves it out of the active list and counts it there', async () => {
    renderAt('/')
    await screen.findByText('אין מנויים פעילים')

    const sheetShown = modalShown()

    fireEvent.click(screen.getByRole('button', { name: 'מנוי חדש' }))
    await sheetShown
    await typeNameAndPrice('Netflix', '46.90')
    fireEvent.click(screen.getByRole('button', { name: /עוד פרטים/ }))
    pickMonth(startMonthField(), '2025-11')
    chooseEnded()
    fireEvent.click(saveButton())

    await waitFor(() => expect(toastMessages()).toContain(`${isolated('Netflix')} נוסף למנויים שהסתיימו`))
    expect(screen.getByText('אין מנויים פעילים')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /מנויים שהסתיימו/ })).toHaveTextContent('1')
  })
})
