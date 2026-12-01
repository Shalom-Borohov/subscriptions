import { render, screen, waitFor } from '@testing-library/react'
import { strFromU8, unzipSync } from 'fflate'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import { App } from '../../src/App'
import { db } from '../../src/data/db'
import { resetDb } from './db'
import { removeShare, type stubShare } from './share'

export const RECOVERY_HEADING = 'משהו השתבש'

export const EXPORT_BUTTON = 'ייצוא גיבוי'

export const RELOAD_BUTTON = 'טעינה מחדש'

export const HOME_HASH = '#/'

const FIRST_RENDER_TIMEOUT_MS = 5000

export const subscriptionWithUnreadableName = {
  id: 'bad-subscription',
  name: { text: 'Netflix' },
  terms: [{ fromMonth: '2024-03', amountInMinorUnits: 5490, currency: 'ILS', cycle: 'monthly' }],
  periods: [{ startMonth: '2024-03' }],
}

export async function storeSubscriptionWithUnreadableName() {
  await db.table(db.subscriptions.name).put(subscriptionWithUnreadableName)
}

export function silenceRenderErrors() {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    removeShare()
    window.location.hash = ''
  })
}

export function prepareRecoveryScreen() {
  beforeEach(resetDb)
  silenceRenderErrors()
}

export function openAppAt(hash: string) {
  window.location.hash = hash
  render(<App />)

  return screen.findByRole('heading', { name: RECOVERY_HEADING }, { timeout: FIRST_RENDER_TIMEOUT_MS })
}

export async function sharedArchive(share: ReturnType<typeof stubShare>) {
  await waitFor(() => expect(share).toHaveBeenCalled())

  const [{ files: sharedFiles }] = share.mock.calls[0]

  if (!sharedFiles) {
    throw new Error('the backup was shared without a file')
  }

  const [file] = sharedFiles
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()))

  return { fileName: file.name, data: JSON.parse(strFromU8(files['data.json'])), files }
}
