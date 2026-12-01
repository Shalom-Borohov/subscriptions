import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { endSubscription } from '../../src/domain/periods'
import type { Subscription } from '../../src/domain/types'
import { subscriptionPath } from '../../src/navigation/paths'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { modalShown } from '../helpers/overlays'
import { monthlyTerms } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import {
  SAMPLE_NOW,
  sampleAppleTv,
  sampleInsurance,
  sampleNetflix,
  sampleRates,
  sampleSubscriptions,
} from '../helpers/sampleYear'
import { seedRecords, storedSubscription } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

async function openSheetFrom(shown: Subscription, pageButton: string) {
  await seedRecords([...sampleSubscriptions.filter(({ id }) => id !== shown.id), shown], sampleRates)
  renderAt(subscriptionPath(shown.id))

  const sheetShown = modalShown()

  fireEvent.click(await screen.findByRole('button', { name: pageButton }))
  await sheetShown
}

const sheetButton = (name: string) => screen.getAllByRole('button', { name }).at(-1)

function clickSheetButton(name: string) {
  const button = sheetButton(name)

  if (!button) {
    throw new Error(`no ${name} button`)
  }

  fireEvent.click(button)
}

describe('ending a subscription', () => {
  it('asks for the last month, this month by default, then shows the months it ran', async () => {
    await openSheetFrom(sampleNetflix, 'סיום המנוי')

    expect(screen.getByLabelText('החודש האחרון')).toHaveValue('2026-11')
    expect(screen.getByText('אפשר מ־מרץ 2024 והלאה')).toBeInTheDocument()

    clickSheetButton('סיום המנוי')

    await waitFor(async () =>
      expect((await storedSubscription(sampleNetflix.id))?.periods).toEqual([{ startMonth: '2024-03', endMonth: '2026-11' }]),
    )
    expect(await screen.findByText('33 חודשים · עד נובמבר 2026')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByText(/מהחודש/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'חידוש המנוי' })).toBeInTheDocument()
  })

  it('ends a yearly subscription by default in the last month of the paid year', async () => {
    await openSheetFrom(sampleInsurance, 'סיום המנוי')

    expect(screen.getByLabelText('החודש האחרון')).toHaveValue('2027-02')
  })
})

describe('an ended subscription', () => {
  it('shows the months it ran in place of the bar and the next charge', async () => {
    await seedRecords(sampleSubscriptions, sampleRates)
    renderAt(subscriptionPath(sampleAppleTv.id))

    expect(await screen.findByText('21 חודשים · עד אוקטובר 2026')).toBeInTheDocument()
    expect(screen.queryByText(/החיוב הבא/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'סיום המנוי' })).not.toBeInTheDocument()
  })

  it('restarts after a gap with a new price, keeping the earlier period', async () => {
    await openSheetFrom(sampleAppleTv, 'חידוש המנוי')

    expect(screen.getByLabelText('החל מחודש')).toHaveValue('2026-11')
    expect(screen.getByLabelText('מחיר')).toHaveValue('21.90')

    fireEvent.change(screen.getByLabelText('החל מחודש'), { target: { value: '2027-01' } })
    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '24.90' } })
    clickSheetButton('שמירה')

    await waitFor(async () =>
      expect(await storedSubscription(sampleAppleTv.id)).toMatchObject({
        periods: [{ startMonth: '2025-02', endMonth: '2026-10' }, { startMonth: '2027-01' }],
        terms: [monthlyTerms('2025-02', 2190), monthlyTerms('2027-01', 2490)],
      }),
    )
  })

  it('reopens the same period when restarted within the paid year', async () => {
    const endedInsurance = endSubscription(sampleInsurance, '2027-02')

    await openSheetFrom(endedInsurance, 'חידוש המנוי')

    clickSheetButton('שמירה')

    await waitFor(async () => expect((await storedSubscription(sampleInsurance.id))?.periods).toEqual([{ startMonth: '2026-03' }]))
    expect(await screen.findByRole('button', { name: 'סיום המנוי' })).toBeInTheDocument()
  })
})
