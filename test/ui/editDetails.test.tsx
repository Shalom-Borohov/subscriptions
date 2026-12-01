import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { subscriptionPath } from '../../src/navigation/paths'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { actionSheetShown, clickActionSheetButton, modalShown } from '../helpers/overlays'
import { monthlyTerms } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW, sampleNetflix, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'
import { seedRecords, storedSubscription } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const storedNetflix = () => storedSubscription(sampleNetflix.id)

async function openEditDetails() {
  await seedRecords(sampleSubscriptions, sampleRates)
  renderAt(subscriptionPath(sampleNetflix.id))

  const menuShown = actionSheetShown()

  fireEvent.click(await screen.findByRole('button', { name: 'עוד' }))
  await menuShown

  const sheetShown = modalShown()

  clickActionSheetButton('עריכת פרטים')
  await sheetShown
}

const saveButton = () => screen.getByRole('button', { name: 'שמירה' })

describe('editing the details', () => {
  it('presets every detail and saves the changed ones', async () => {
    await openEditDetails()

    expect(screen.getByLabelText('שם')).toHaveValue('Netflix')
    expect(screen.getByLabelText('חודש התחלה')).toHaveValue('2024-03')
    expect(screen.getByLabelText('יום חיוב')).toHaveValue('3')
    expect(screen.getByLabelText('קטגוריה')).toHaveValue('בידור')
    expect(screen.getByLabelText('אמצעי תשלום')).toHaveValue('ויזה 4821')

    fireEvent.change(screen.getByLabelText('שם'), { target: { value: 'Netflix Premium' } })
    fireEvent.change(screen.getByLabelText('הערה'), { target: { value: 'חשבון משפחתי' } })
    fireEvent.click(saveButton())

    await waitFor(async () =>
      expect(await storedNetflix()).toMatchObject({ name: 'Netflix Premium', note: 'חשבון משפחתי', billingDay: 3 }),
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Netflix Premium' })).toBeInTheDocument()
  })

  it('keeps שמירה disabled without a name', async () => {
    await openEditDetails()

    fireEvent.change(screen.getByLabelText('שם'), { target: { value: '  ' } })

    expect(saveButton()).toBeDisabled()
  })

  it('moves the start and the first price together, up to the month before the second price', async () => {
    await openEditDetails()

    expect(screen.getByText('אפשר עד יולי 2026')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('חודש התחלה'), { target: { value: '2026-09' } })
    expect(screen.getByLabelText('חודש התחלה')).toHaveValue('2026-07')

    fireEvent.change(screen.getByLabelText('חודש התחלה'), { target: { value: '2024-01' } })
    fireEvent.click(saveButton())

    await waitFor(async () =>
      expect(await storedNetflix()).toMatchObject({
        periods: [{ startMonth: '2024-01' }],
        terms: [monthlyTerms('2024-01', 4690), monthlyTerms('2026-08', 5490)],
      }),
    )
  })

  it('removes the billing day and offers to add it back', async () => {
    await openEditDetails()

    fireEvent.change(screen.getByLabelText('יום חיוב'), { target: { value: '' } })
    fireEvent.click(saveButton())

    expect(await screen.findByRole('button', { name: 'הוספת יום חיוב' })).toBeInTheDocument()
    expect((await storedNetflix())?.billingDay).toBeUndefined()
  })
})
