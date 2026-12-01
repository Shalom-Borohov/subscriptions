import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { endSubscription } from '../../src/domain/periods'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { monthlyTerms, subscription } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW, sampleNetflix, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'
import { seedRecords } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const monthRow = async (monthName: string) =>
  (await screen.findAllByRole('listitem')).find(
    (row) => within(row).queryByText(monthName, { selector: '.month-name' }) !== null,
  )

async function openSampleHistory() {
  await seedRecords(sampleSubscriptions, sampleRates)
  renderAt('/history')
}

describe('spending over time', () => {
  it('leads with this year so far and its average per month', async () => {
    await openSampleHistory()

    const heading = await screen.findByRole('heading', { level: 1 })

    expect(heading).toHaveTextContent('≈ ₪5,119')
    expect(heading).toHaveTextContent('ב־2026')
    expect(screen.getByText(/^ממוצע/)).toHaveTextContent('≈ ₪465')
  })

  it('lists this year newest first, each month with its cost', async () => {
    await openSampleHistory()

    const november = await monthRow('נובמבר')
    const january = await monthRow('ינואר')

    expect(november).toHaveTextContent('≈ ₪491')
    expect(january).toHaveTextContent('≈ ₪386')

    const rows = await screen.findAllByRole('listitem')

    expect(rows.indexOf(november ?? rows[0])).toBeLessThan(rows.indexOf(january ?? rows[0]))
  })

  it('says under a month what made it differ from the month before', async () => {
    await openSampleHistory()

    expect(await monthRow('נובמבר')).toHaveTextContent(`${isolated('Apple TV+')} הסתיים`)
    expect(await monthRow('ספטמבר')).toHaveTextContent(`${isolated('YouTube Premium')} נוסף`)
    expect(await monthRow('אוגוסט')).toHaveTextContent(`${isolated('Netflix')} התייקר ב־₪8`)
    expect(await monthRow('יולי')).not.toHaveTextContent(/נוסף|הסתיים|התייקר/)
  })

  it('names the largest change and counts the rest', async () => {
    const large = subscription({ name: 'חדר כושר', terms: [monthlyTerms('2026-05', 21900)] })
    const small = subscription({ name: 'Spotify', terms: [monthlyTerms('2026-05', 2390)] })
    const smaller = subscription({ name: 'iCloud+', terms: [monthlyTerms('2026-05', 1190)] })

    await seedRecords([large, small, smaller])
    renderAt('/history')

    expect(await monthRow('מאי')).toHaveTextContent(`${isolated('חדר כושר')} נוסף ועוד 2`)
  })

  it('lists earlier years under their year and total, back to the first month', async () => {
    await openSampleHistory()

    expect(await screen.findByRole('heading', { level: 2, name: /2025/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /2023/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: /2022/ })).not.toBeInTheDocument()
  })

  it("names a subscription ended this month that still counts in this month's row", async () => {
    await seedRecords([endSubscription(sampleNetflix, '2026-11')])
    renderAt('/history')

    expect(await monthRow('נובמבר')).toHaveTextContent(`כולל ${isolated('Netflix')}, שהסתיים`)
  })

  it('says so when there is nothing to show yet', async () => {
    renderAt('/history')

    expect(await screen.findByText('עדיין אין חודשים להציג.')).toBeVisible()
  })
})
