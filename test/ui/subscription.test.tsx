import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { allRecords } from '../../src/data/recordsContext'
import { subscriptionPath } from '../../src/navigation/paths'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { expectInOrder } from '../helpers/ionic'
import {
  actionSheetButtons,
  actionSheetShown,
  alertButtons,
  alertHeader,
  alertMessage,
  alertShown,
  clickActionSheetButton,
  clickAlertButton,
  modalShown,
  shownSheetName,
} from '../helpers/overlays'
import { monthlyTerms, subscription } from '../helpers/records'
import { currentPath, renderAt } from '../helpers/renderAt'
import {
  SAMPLE_NOW,
  sampleClaude,
  sampleInsurance,
  sampleNetflix,
  sampleRates,
  sampleSubscriptions,
} from '../helpers/sampleYear'
import { seedRecords } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const pricePanel = () => screen.getByRole('region', { name: 'היסטוריית מחיר' })

async function openSampleNetflix() {
  await seedRecords(sampleSubscriptions, sampleRates)
  renderAt(subscriptionPath(sampleNetflix.id))

  return screen.findByRole('heading', { level: 1, name: 'Netflix' })
}

describe('a subscription page', () => {
  it('opens a subscription whose id from a backup has a slash in it', async () => {
    const slashed = subscription({ id: 'backup/7', name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)] })

    await seedRecords([slashed])
    renderAt(subscriptionPath(slashed.id))

    expect(await screen.findByRole('heading', { level: 1, name: 'Spotify' })).toBeInTheDocument()
  })

  it('leads with the price, its share of the month and the next charge', async () => {
    await openSampleNetflix()

    expect(screen.getByText(`${isolated('בידור')} · ${isolated('ויזה 4821')}`)).toBeInTheDocument()
    expect(screen.getAllByText('₪54.90')).toHaveLength(2)
    expect(screen.getByText('בחודש')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Netflix הוא כ־11% מהסכום החודשי' })).toBeInTheDocument()
    expect(screen.getByText('11% מהחודש · החיוב הבא ב־3 בדצמבר')).toBeInTheDocument()
  })

  it('lists every price newest first, ends with שינוי מחיר and says what it cost since the start', async () => {
    await openSampleNetflix()

    expect(within(pricePanel()).getByText('₪46.90')).toBeInTheDocument()
    await expectInOrder(['מאוגוסט 2026', 'ממרץ 2024', 'שינוי מחיר'])
    expect(screen.getByText('₪1,580')).toBeInTheDocument()
    expect(screen.getByText(/מאז מרץ 2024/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'סיום המנוי' })).toBeInTheDocument()
  })

  it('shows a yearly price large with its monthly figure beside it', async () => {
    await seedRecords(sampleSubscriptions, sampleRates)
    renderAt(subscriptionPath(sampleInsurance.id))

    await screen.findByRole('heading', { level: 1, name: 'ביטוח דירה' })
    expect(screen.getByText('₪79').closest('.price-beside')).toHaveTextContent('בשנה · ₪79 בחודש')
    expect(screen.getByText('16% מהחודש · החיוב הבא ב־14 במרץ')).toBeInTheDocument()
  })

  it('shows a dollar price large with about the shekels beside it', async () => {
    await seedRecords(sampleSubscriptions, sampleRates)
    renderAt(subscriptionPath(sampleClaude.id))

    await screen.findByRole('heading', { level: 1, name: 'Claude' })
    expect(screen.getAllByText('$20')).toHaveLength(2)
    expect(screen.getByText('≈ ₪74').closest('.price-beside')).toHaveTextContent(/^≈ ₪74.* בחודש$/)
  })

  it('shows the note as one line under the price', async () => {
    const withNote = subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)], billingDay: 12, note: 'חשבון משפחתי' })

    await seedRecords([withNote])
    renderAt(subscriptionPath(withNote.id))

    expect(await screen.findByText('חשבון משפחתי')).toHaveClass('subscription-note')
  })

  it('offers to add a billing day where the next charge would be, opening עריכת פרטים at that field', async () => {
    const withoutDay = subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)] })

    await seedRecords([withoutDay])
    renderAt(subscriptionPath(withoutDay.id))

    expect(await screen.findByText('100% מהחודש')).toBeInTheDocument()

    const shown = modalShown()

    fireEvent.click(screen.getByRole('button', { name: 'הוספת יום חיוב' }))
    await shown

    await waitFor(() => expect(shownSheetName()).toBe('עריכת פרטים'))
    await waitFor(() => expect(screen.getByLabelText('יום חיוב')).toHaveFocus())
  })

  it('says a subscription that is not there was deleted', async () => {
    renderAt(subscriptionPath('missing'))

    expect(await screen.findByText('המנוי הזה נמחק.')).toBeInTheDocument()
  })
})

describe('deleting from the ⋯ menu', () => {
  it('says how many months it counts in, offers to end it first, and goes home after deleting', async () => {
    await openSampleNetflix()

    const menuShown = actionSheetShown()

    fireEvent.click(screen.getByRole('button', { name: 'עוד' }))
    await menuShown
    expect(actionSheetButtons()).toEqual(['עריכת פרטים', 'מחיקה', 'ביטול'])

    const questionShown = alertShown()

    clickActionSheetButton('מחיקה')
    await questionShown

    expect(alertHeader()).toBe(`למחוק את ${isolated('Netflix')}?`)
    expect(alertMessage()).toBe('הוא נכלל ב־33 חודשים, ומהם הוא יימחק. כדי שיישאר בהם, אפשר לסיים אותו.')
    expect(alertButtons()).toEqual(['סיום המנוי', 'מחיקה', 'ביטול'])

    clickAlertButton('מחיקה')

    await waitFor(() => expect(currentPath()).toBe('/'))
    expect((await allRecords()).subscriptions.map(({ name }) => name)).not.toContain('Netflix')
  })

  it('opens the end step from the delete question', async () => {
    await openSampleNetflix()

    const menuShown = actionSheetShown()

    fireEvent.click(screen.getByRole('button', { name: 'עוד' }))
    await menuShown

    const questionShown = alertShown()

    clickActionSheetButton('מחיקה')
    await questionShown

    const sheetShown = modalShown()

    clickAlertButton('סיום המנוי')
    await sheetShown

    await waitFor(() => expect(shownSheetName()).toBe('סיום המנוי'))
  })
})
