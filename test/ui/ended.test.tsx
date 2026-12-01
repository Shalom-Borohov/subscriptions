import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { endSubscription } from '../../src/domain/periods'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { monthlyTerms, subscription, yearlyTerms } from '../helpers/records'
import { currentPath, renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW, sampleAppleTv, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'
import { seedRecords } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

const endedRows = () => within(screen.getByRole('list', { name: 'מנויים שהסתיימו' })).getAllByRole('button')

describe('the ended list', () => {
  it('lists each ended subscription with its last month and opens its page', async () => {
    await seedRecords(sampleSubscriptions, sampleRates)
    renderAt('/ended')

    expect(await screen.findByRole('heading', { level: 1, name: 'מנויים שהסתיימו' })).toBeInTheDocument()
    await screen.findByRole('list', { name: 'מנויים שהסתיימו' })

    const [appleTv] = endedRows()

    expect(endedRows()).toHaveLength(1)
    expect(appleTv.querySelector('.row-name')).toHaveTextContent('Apple TV+')
    expect(appleTv.querySelector('.row-line')).toHaveTextContent('הסתיים באוקטובר 2026')
    expect(within(appleTv).getByText('₪21.90').closest('.amount')).toHaveClass('is-soft')
    expect(appleTv.querySelector('.share-dot')).toHaveClass('shade-ended')

    fireEvent.click(appleTv)

    await waitFor(() => expect(currentPath()).toBe(`/subscriptions/${sampleAppleTv.id}`))
  })

  it('puts the latest ended first and marks a yearly one', async () => {
    const insurance = endSubscription(
      subscription({ name: 'ביטוח דירה', terms: [yearlyTerms('2025-03', 94800)], renewalMonth: 3 }),
      '2027-02',
    )
    const magazine = endSubscription(subscription({ name: 'עיתון', terms: [monthlyTerms('2024-01', 3900)] }), '2025-05')

    await seedRecords([magazine, insurance])
    renderAt('/ended')
    await screen.findByRole('list', { name: 'מנויים שהסתיימו' })

    expect(endedRows().map((row) => row.querySelector('.row-name')?.textContent)).toEqual(['ביטוח דירה', 'עיתון'])
    expect(endedRows()[0].querySelector('.row-line')).toHaveTextContent('הסתיים בפברואר 2027 · כל שנה')
  })

  it('says when nothing has ended', async () => {
    renderAt('/ended')

    expect(await screen.findByText('אין מנויים שהסתיימו')).toBeInTheDocument()
  })
})
