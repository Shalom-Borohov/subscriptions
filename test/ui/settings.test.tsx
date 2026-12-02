import { fireEvent, screen, waitFor } from '@testing-library/react'
import { strToU8, zipSync } from 'fflate'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_BACKUP_FILE_BYTES } from '../../src/data/backup'
import { setDollarRate } from '../../src/data/ratesRepo'
import { allRecords } from '../../src/data/recordsContext'
import { setSalary } from '../../src/data/salaryRepo'
import { addSubscription } from '../../src/data/subscriptionsRepo'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { alertShown, clickAlertButton, toastMessages } from '../helpers/overlays'
import { dollarRate, monthlyTerms, salary, subscription } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { SAMPLE_NOW } from '../helpers/sampleYear'

freezeDate(SAMPLE_NOW)

beforeEach(resetDb)

describe('settings', () => {
  it('says how many subscriptions the backup holds', async () => {
    await addSubscription({ name: 'Netflix', terms: monthlyTerms('2024-03', 5490) })
    await addSubscription({ name: 'Spotify', terms: monthlyTerms('2023-05', 2390) })

    renderAt('/settings')

    expect(await screen.findByText('2 מנויים')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'הגדרות' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ייצוא גיבוי' })).toBeVisible()
    expect(screen.getByText(/^גרסה 0\.3\.0/)).toBeInTheDocument()
  })

  it('refuses a file too large to be a backup without reading it', async () => {
    const tooLarge = new File(['zip'], 'subscriptions-backup.zip', { type: 'application/zip' })
    const readFile = vi.spyOn(tooLarge, 'arrayBuffer')

    Object.defineProperty(tooLarge, 'size', { value: MAX_BACKUP_FILE_BYTES + 1 })
    renderAt('/settings')
    fireEvent.change(await screen.findByLabelText('קובץ גיבוי'), { target: { files: [tooLarge] } })

    await waitFor(() => expect(toastMessages()).toContain('הקובץ אינו גיבוי תקין'))
    expect(readFile).not.toHaveBeenCalled()
  })
})

describe('the dollar rate in settings', () => {
  it('says when there is no rate yet', async () => {
    renderAt('/settings')

    expect(await screen.findByText('עדיין אין שער. הוא נשאל עם המנוי הראשון בדולר.')).toBeVisible()
  })

  it('shows the rate of this month and changes it from this month on', async () => {
    await setDollarRate(dollarRate('2026-01', 3.7))
    renderAt('/settings')

    expect(await screen.findByText('₪3.70')).toBeVisible()

    fireEvent.change(screen.getByLabelText('שער חדש'), { target: { value: '3.6' } })
    fireEvent.click(screen.getByRole('button', { name: 'שמירת השער' }))

    await waitFor(async () =>
      expect((await allRecords()).dollarRates).toEqual([dollarRate('2026-01', 3.7), dollarRate('2026-11', 3.6)]),
    )
    expect(await screen.findByText('₪3.60')).toBeVisible()
  })

  it('saves a new rate with the return key', async () => {
    await setDollarRate(dollarRate('2026-01', 3.7))
    renderAt('/settings')

    const newRate = await screen.findByLabelText('שער חדש')

    expect(newRate).toHaveAttribute('enterkeyhint', 'done')
    expect(newRate).toHaveAttribute('autocomplete', 'off')
    fireEvent.change(newRate, { target: { value: '3.6' } })
    fireEvent.keyDown(newRate, { key: 'Enter' })

    await waitFor(async () => expect((await allRecords()).dollarRates).toContainEqual(dollarRate('2026-11', 3.6)))
  })

  it('says how to write a rate it cannot read once the field is left', async () => {
    await setDollarRate(dollarRate('2026-01', 3.7))
    renderAt('/settings')

    const newRate = await screen.findByLabelText('שער חדש')

    fireEvent.change(newRate, { target: { value: '3.65432' } })
    fireEvent.blur(newRate)

    expect(newRate).toHaveAccessibleDescription('שער במספרים, למשל 3.7')
    expect(newRate).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(newRate, { target: { value: '3.6543' } })
    expect(screen.queryByText('שער במספרים, למשל 3.7')).not.toBeInTheDocument()
  })
})

describe('the salary in settings', () => {
  it('offers a field before any salary is saved', async () => {
    renderAt('/settings')

    expect(await screen.findByRole('heading', { level: 2, name: 'משכורת' })).toBeVisible()
    expect(screen.getByText('עוד לא נשמרה משכורת. משכורת נטו לחודש מראה כמה ממנה הולך למנויים.')).toBeVisible()
    expect(screen.getByLabelText('משכורת לחודש')).toBeVisible()
    expect(screen.getByRole('button', { name: 'שמירת המשכורת' })).toBeDisabled()
  })

  it('saves the salary from this month on and shows it', async () => {
    await setSalary(salary('2026-03', 12000))
    renderAt('/settings')

    expect(await screen.findByText('₪12,000')).toBeVisible()

    fireEvent.change(screen.getByLabelText('משכורת חדשה'), { target: { value: '14,000' } })
    fireEvent.click(screen.getByRole('button', { name: 'שמירת המשכורת' }))

    await waitFor(async () =>
      expect((await allRecords()).salaries).toEqual([salary('2026-03', 12000), salary('2026-11', 14000)]),
    )
    expect(await screen.findByText('₪14,000')).toBeVisible()
    await waitFor(() => expect(toastMessages()).toContain('המשכורת נשמרה'))
  })

  it('saves a salary with the return key', async () => {
    renderAt('/settings')

    const newSalary = await screen.findByLabelText('משכורת לחודש')

    expect(newSalary).toHaveAttribute('inputmode', 'numeric')
    fireEvent.change(newSalary, { target: { value: '14000' } })
    fireEvent.keyDown(newSalary, { key: 'Enter' })

    await waitFor(async () => expect((await allRecords()).salaries).toEqual([salary('2026-11', 14000)]))
  })

  it('says how to write a salary it cannot read once the field is left', async () => {
    renderAt('/settings')

    const newSalary = await screen.findByLabelText('משכורת לחודש')

    fireEvent.change(newSalary, { target: { value: '14000.5' } })
    fireEvent.blur(newSalary)

    expect(newSalary).toHaveAccessibleDescription('משכורת בשקלים שלמים, למשל 14000')
  })
})

describe('restoring a backup', () => {
  const backupFile = (data: object) =>
    new File([zipSync({ 'data.json': strToU8(JSON.stringify(data)) })], 'subscriptions-backup.zip', {
      type: 'application/zip',
    })

  it('says the action failed when a readable backup cannot be written', async () => {
    const netflix = subscription({ name: 'Netflix', terms: [monthlyTerms('2024-03', 5490)] })
    const twice = backupFile({ version: 1, exportedAt: 0, subscriptions: [netflix, netflix], dollarRates: [] })

    renderAt('/settings')

    const confirmShown = alertShown()

    fireEvent.change(await screen.findByLabelText('קובץ גיבוי'), { target: { files: [twice] } })
    await confirmShown
    clickAlertButton('החלפת הכול')

    await waitFor(() => expect(toastMessages()).toContain('הפעולה לא הצליחה'))
    expect(toastMessages()).not.toContain('הקובץ אינו גיבוי תקין')
  })
})
