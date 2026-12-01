import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { subscriptionPath } from '../../src/navigation/paths'
import { resetDb } from '../helpers/db'
import { renderAt } from '../helpers/renderAt'
import { monthlyTerms, subscription } from '../helpers/records'
import { seedRecords } from '../helpers/seed'
import { leaveAndComeBack } from '../helpers/visibility'

const pwa = vi.hoisted(() => ({ needRefresh: true, updateServiceWorker: vi.fn(async () => {}) }))

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [pwa.needRefresh, vi.fn()],
    updateServiceWorker: pwa.updateServiceWorker,
  }),
}))

const READY = 'גרסה חדשה זמינה'

const KEYBOARD_SHOWN = 'ionKeyboardDidShow'

const KEYBOARD_HIDDEN = 'ionKeyboardDidHide'

beforeEach(async () => {
  await resetDb()
  pwa.needRefresh = true
  pwa.updateServiceWorker.mockClear()
})

describe('a new version of the app', () => {
  it.each(['/', '/settings'])('is offered on %s', async (path) => {
    renderAt(path)

    expect(await screen.findByText(READY)).toBeInTheDocument()
  })

  it.each(['/history', '/ended'])('is offered on %s', async (path) => {
    renderAt(path)

    expect(await screen.findByText(READY)).toBeInTheDocument()
  })

  it("is offered on a subscription's page", async () => {
    const spotify = subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)] })

    await seedRecords([spotify])
    renderAt(subscriptionPath(spotify.id))

    expect(await screen.findByText(READY)).toBeInTheDocument()
  })

  it('hides the dismiss icon from screen readers', async () => {
    renderAt('/')

    const dismiss = await screen.findByRole('button', { name: 'לא עכשיו' })

    expect(dismiss.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('updates when עדכון is tapped, once', async () => {
    renderAt('/')

    const update = await screen.findByRole('button', { name: 'עדכון' })

    fireEvent.click(update)
    fireEvent.click(update)

    expect(pwa.updateServiceWorker).toHaveBeenCalledTimes(1)
    expect(update).toBeDisabled()
  })

  it('is announced as a status', async () => {
    renderAt('/')

    expect((await screen.findByText(READY)).closest('[role="status"]')).toHaveClass('update-bar')
  })

  it('can be put off until the app comes back from the background', async () => {
    renderAt('/')

    fireEvent.click(await screen.findByRole('button', { name: 'לא עכשיו' }))
    await waitFor(() => expect(screen.queryByText(READY)).not.toBeInTheDocument())

    await leaveAndComeBack()

    expect(await screen.findByText(READY)).toBeInTheDocument()
  })

  it('steps aside while the keyboard is up', async () => {
    renderAt('/')

    expect(await screen.findByText(READY)).toBeInTheDocument()

    act(() => window.dispatchEvent(new Event(KEYBOARD_SHOWN)))

    expect(screen.queryByText(READY)).not.toBeInTheDocument()

    act(() => window.dispatchEvent(new Event(KEYBOARD_HIDDEN)))

    expect(await screen.findByText(READY)).toBeInTheDocument()
  })

  it('shows nothing while there is no new version', async () => {
    pwa.needRefresh = false
    renderAt('/')

    await waitFor(() => expect(document.querySelector('.ion-page')).toBeInTheDocument())
    expect(screen.queryByText(READY)).not.toBeInTheDocument()
  })
})
