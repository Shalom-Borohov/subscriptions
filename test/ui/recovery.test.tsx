import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../src/App'
import { db } from '../../src/data/db'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import {
  EXPORT_BUTTON,
  HOME_HASH,
  openAppAt,
  prepareRecoveryScreen,
  RECOVERY_HEADING,
  RELOAD_BUTTON,
  sharedArchive,
  storeSubscriptionWithUnreadableName,
  subscriptionWithUnreadableName,
} from '../helpers/recovery'
import { dollarRate, monthlyTerms, subscription } from '../helpers/records'
import { spyOnReload } from '../helpers/reload'
import { SAMPLE_NOW } from '../helpers/sampleYear'
import { seedRecords } from '../helpers/seed'
import { expiredTap, stubShare } from '../helpers/share'


const soundSubscription = subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)], billingDay: 12 })

async function seedWithBadSubscription() {
  await seedRecords([soundSubscription], [dollarRate('2026-01', 3.7)])
  await storeSubscriptionWithUnreadableName()
}

async function openOnBadSubscription() {
  await seedWithBadSubscription()
  await openAppAt(HOME_HASH)
}

const tapExport = () => fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))

describe('a page that cannot draw', () => {
  prepareRecoveryScreen()
  freezeDate(SAMPLE_NOW)

  it('shows the recovery screen instead of a blank page', async () => {
    await seedWithBadSubscription()

    expect(await openAppAt(HOME_HASH)).toBeVisible()
    expect(screen.getByRole('button', { name: EXPORT_BUTTON })).toBeVisible()
    expect(screen.getByRole('button', { name: RELOAD_BUTTON })).toBeVisible()
  })

  it('exports the same zip as settings, every record included, the bad one as it is', async () => {
    const share = stubShare()

    await openOnBadSubscription()
    tapExport()

    const { fileName, data } = await sharedArchive(share)

    expect(fileName).toBe('subscriptions-backup-2026-11-30.zip')
    expect(data.subscriptions).toHaveLength(2)
    expect(data.subscriptions).toContainEqual(soundSubscription)
    expect(data.subscriptions).toContainEqual(subscriptionWithUnreadableName)
    expect(data.dollarRates).toEqual([dollarRate('2026-01', 3.7)])
  })

  it('keeps the file for another tap when the share tap expired, and shares it again', async () => {
    const share = stubShare(expiredTap)

    await openOnBadSubscription()
    tapExport()

    expect(await screen.findByText('הגיבוי מוכן לשיתוף.')).toBeVisible()

    share.mockResolvedValue(undefined)
    fireEvent.click(screen.getByRole('button', { name: 'שיתוף' }))

    await waitFor(() => expect(share).toHaveBeenCalledTimes(2))
    expect(share.mock.calls[1][0].files).toEqual(share.mock.calls[0][0].files)
  })

  it('never changes what is stored', async () => {
    const share = stubShare()

    await seedWithBadSubscription()

    const before = await db.table(db.subscriptions.name).toArray()

    await openAppAt(HOME_HASH)
    tapExport()
    await sharedArchive(share)

    expect(await db.table(db.subscriptions.name).toArray()).toEqual(before)
  })

  it('reloads at the start, so the page that could not draw does not open again', async () => {
    const reload = spyOnReload()

    await openOnBadSubscription()
    fireEvent.click(screen.getByRole('button', { name: RELOAD_BUTTON }))

    expect(window.location.hash).toBe('')
    expect(reload).toHaveBeenCalledOnce()
  })
})

describe('the app with sound records', () => {
  beforeEach(resetDb)

  it('does not show the recovery screen', async () => {
    await seedRecords([soundSubscription])
    window.location.hash = HOME_HASH
    render(<App />)

    expect(await screen.findByText('Spotify')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: RECOVERY_HEADING })).not.toBeInTheDocument()
    window.location.hash = ''
  })
})
