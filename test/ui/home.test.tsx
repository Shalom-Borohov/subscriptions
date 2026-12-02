import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { currentPath, renderAt } from '../helpers/renderAt'
import { isolated } from '../helpers/bidi'
import { modalShown, toastMessages } from '../helpers/overlays'
import { monthlyTerms, salary, subscription, yearlyTerms } from '../helpers/records'
import { SAMPLE_NOW, sampleAppleTv, sampleNetflix, sampleRates, sampleSubscriptions } from '../helpers/sampleYear'
import { seedRecords } from '../helpers/seed'

freezeDate(SAMPLE_NOW)

beforeEach(async () => {
  localStorage.clear()
  await resetDb()
})

const BY_DATE_NAMES = ['חדר כושר', 'Netflix', 'iCloud+', 'Spotify', 'Claude', 'YouTube Premium', 'ביטוח דירה']

const BY_PRICE_NAMES = ['חדר כושר', 'ביטוח דירה', 'Claude', 'Netflix', 'YouTube Premium', 'Spotify', 'iCloud+']

const ACTIVE_LIST = 'מנויים פעילים'

const subscriptionRows = (listName = ACTIVE_LIST) =>
  within(screen.getByRole('list', { name: listName })).getAllByRole('button')

const nameOfRow = (row: HTMLElement) => row.querySelector('.row-name')?.textContent

const rowNames = (listName = ACTIVE_LIST) => subscriptionRows(listName).map(nameOfRow)

function rowOf(name: string) {
  const row = subscriptionRows().find((candidate) => nameOfRow(candidate) === name)

  if (!row) {
    throw new Error(`no row for ${name}`)
  }

  return row
}

const lineOf = (name: string) => rowOf(name).querySelector('.row-line')?.textContent

async function openSampleHome() {
  await seedRecords(sampleSubscriptions, sampleRates)
  renderAt('/')
  await screen.findByText('≈ ₪491')
}

describe('home with the sample month', () => {
  it('shows the month total and lists the seven active subscriptions by next charge', async () => {
    await openSampleHome()

    expect(screen.getByRole('heading', { level: 1, name: 'מנויים' })).toBeInTheDocument()
    expect(screen.getByText('בחודש')).toBeInTheDocument()
    expect(rowNames()).toEqual(BY_DATE_NAMES)
  })

  it('orders by price on לפי מחיר and remembers the order the next time home opens', async () => {
    await openSampleHome()

    fireEvent.click(screen.getByRole('radio', { name: 'לפי מחיר' }))

    expect(rowNames()).toEqual(BY_PRICE_NAMES)

    cleanup()
    renderAt('/')
    await screen.findByText('≈ ₪491')

    expect(screen.getByRole('radio', { name: 'לפי מחיר' })).toBeChecked()
    expect(rowNames()).toEqual(BY_PRICE_NAMES)
  })

  it('shows a yearly subscription at its yearly charge by date and at its monthly figure by price', async () => {
    await openSampleHome()

    expect(lineOf('ביטוח דירה')).toBe('14 במרץ · ₪79 לחודש')
    expect(within(rowOf('ביטוח דירה')).getByText('₪948')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'לפי מחיר' }))

    expect(lineOf('ביטוח דירה')).toBe('₪948 לשנה')
    expect(within(rowOf('ביטוח דירה')).getByText('₪79')).toBeInTheDocument()
  })

  it('shows a dollar subscription in shekels at the end and its dollar price in the line, in both orders', async () => {
    await openSampleHome()

    expect(lineOf('Claude')).toBe('18 בדצמבר · $20')
    expect(within(rowOf('Claude')).getByText('≈ ₪74')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'לפי מחיר' }))

    expect(lineOf('Claude')).toBe('18 בדצמבר · $20')
    expect(within(rowOf('Claude')).getByText('≈ ₪74')).toBeInTheDocument()
  })

  it('names the bar with each share and reads the yearly line before where it leads', async () => {
    await openSampleHome()

    expect(
      screen.getByRole('img', {
        name: 'חלוקת הסכום החודשי: חדר כושר 45%, ביטוח דירה 16%, Claude 15%, Netflix 11%, YouTube Premium 6%, Spotify 5%, iCloud+ 2%',
      }),
    ).toBeInTheDocument()

    const yearlyLine = screen.getByRole('button', { name: '7 מנויים · בערך ₪5,887 בשנה, הוצאות לאורך זמן' })

    expect(within(yearlyLine).getByText('≈ ₪5,887')).toBeInTheDocument()

    fireEvent.click(yearlyLine)

    await waitFor(() => expect(currentPath()).toBe('/history'))
  })

  it('opens הגדרות from the gear', async () => {
    await openSampleHome()

    fireEvent.click(screen.getByRole('button', { name: 'הגדרות' }))

    await waitFor(() => expect(currentPath()).toBe('/settings'))
  })

  it('opens a subscription\'s page from its row', async () => {
    await openSampleHome()

    fireEvent.click(rowOf('Netflix'))

    await waitFor(() => expect(currentPath()).toBe(`/subscriptions/${sampleNetflix.id}`))
  })

  it('leads to the ended list from one quiet row with their number', async () => {
    await openSampleHome()

    const endedRow = screen.getByRole('button', { name: /מנויים שהסתיימו/ })

    expect(endedRow).toHaveTextContent('1')
    expect(rowNames()).not.toContain('Apple TV+')

    fireEvent.click(endedRow)

    await waitFor(() => expect(currentPath()).toBe('/ended'))
  })

  it('shows tomorrow\'s charge as מחר and a monthly price with its agorot', async () => {
    await openSampleHome()

    expect(lineOf('חדר כושר')).toBe('מחר')
    expect(within(rowOf('Netflix')).getByText('₪54.90')).toBeInTheDocument()
  })
})

describe('home against the salary', () => {
  const SALARY_LINE = 'המנויים הם בערך 4% מהמשכורת, הגדרות'

  it('says nothing about a salary before one is saved', async () => {
    await openSampleHome()

    expect(screen.queryByText(/מהמשכורת/)).not.toBeInTheDocument()
  })

  it('ends the top block with the share of this month\'s salary, after the yearly line', async () => {
    await seedRecords(sampleSubscriptions, sampleRates, [salary('2026-01', 14000)])
    renderAt('/')

    const salaryLine = await screen.findByRole('button', { name: SALARY_LINE })
    const yearlyLine = screen.getByRole('button', { name: /הוצאות לאורך זמן/ })

    expect(within(salaryLine).getByText('≈ 4%')).toBeVisible()
    expect(screen.queryByText(/14,000/)).not.toBeInTheDocument()
    expect(yearlyLine.compareDocumentPosition(salaryLine)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('shows an exact share when no dollar price is in the month', async () => {
    await seedRecords([subscription({ name: 'חדר כושר', terms: [monthlyTerms('2025-01', 21900)] })], [], [
      salary('2026-01', 10000),
    ])
    renderAt('/')

    expect(await screen.findByRole('button', { name: 'המנויים הם 2% מהמשכורת, הגדרות' })).toBeVisible()
  })

  it('opens הגדרות from the salary line', async () => {
    await seedRecords(sampleSubscriptions, sampleRates, [salary('2026-01', 14000)])
    renderAt('/')

    fireEvent.click(await screen.findByRole('button', { name: SALARY_LINE }))

    await waitFor(() => expect(currentPath()).toBe('/settings'))
  })

  it('shows no salary line when nothing runs', async () => {
    await seedRecords([sampleAppleTv], sampleRates, [salary('2026-01', 14000)])
    renderAt('/')

    expect(await screen.findByText('אין מנויים פעילים')).toBeVisible()
    expect(screen.queryByText(/מהמשכורת/)).not.toBeInTheDocument()
  })
})

describe('home with nothing running', () => {
  it('shows one short line and מנוי חדש, with no bar and no ₪0, before the first subscription', async () => {
    renderAt('/')

    expect(await screen.findByText('אין מנויים פעילים')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'מנוי חדש' })).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByText(/₪0/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /הוצאות לאורך זמן/ })).not.toBeInTheDocument()
  })

  it('keeps the way into spending over time, the ended row and a subscription still to start', async () => {
    const swimming = subscription({ name: 'שחייה', terms: [monthlyTerms('2027-01', 15000)], billingDay: 5 })

    await seedRecords([sampleAppleTv, swimming])
    renderAt('/')

    expect(await screen.findByText('אין מנויים פעילים')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(rowNames('מנויים')).toEqual(['שחייה'])
    expect(screen.getByRole('button', { name: /מנויים שהסתיימו/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'הוצאות לאורך זמן' }))

    await waitFor(() => expect(currentPath()).toBe('/history'))
  })

  it('leads nowhere when the only subscription starts later and there is no past month yet', async () => {
    const swimming = subscription({ name: 'שחייה', terms: [monthlyTerms('2027-01', 15000)], billingDay: 5 })

    await seedRecords([swimming])
    renderAt('/')

    expect(await screen.findByText('אין מנויים פעילים')).toBeInTheDocument()
    expect(rowNames('מנויים')).toEqual(['שחייה'])
    expect(screen.queryByRole('list', { name: 'מנויים פעילים' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'הוצאות לאורך זמן' })).not.toBeInTheDocument()
  })
})

describe('adding from home', () => {
  it('closes the sheet, names what was saved and lists it', async () => {
    renderAt('/')
    await screen.findByText('אין מנויים פעילים')

    const sheetShown = modalShown()

    fireEvent.click(screen.getByRole('button', { name: 'מנוי חדש' }))
    await sheetShown
    fireEvent.change(screen.getByLabelText('שם'), { target: { value: 'Netflix' } })
    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '54.90' } })
    fireEvent.click(screen.getByRole('button', { name: 'שמירה' }))

    await waitFor(() => expect(toastMessages()).toContain(`${isolated('Netflix')} נוסף`))
    expect(await screen.findByText('₪55')).toBeInTheDocument()
    expect(document.querySelector('ion-toast')).toMatchObject({ position: 'bottom' })
    expect(rowNames()).toEqual(['Netflix'])
    expect(lineOf('Netflix')).toBe('בלי יום חיוב')
  })

  it('names what was saved only once the sheet has closed', async () => {
    const steps: string[] = []

    renderAt('/')
    await screen.findByText('אין מנויים פעילים')

    const sheetShown = modalShown()

    fireEvent.click(screen.getByRole('button', { name: 'מנוי חדש' }))
    await sheetShown
    document.addEventListener('ionModalDidDismiss', () => steps.push('sheet closed'), { once: true })
    document.addEventListener('ionToastWillPresent', () => steps.push('message'), { once: true })
    fireEvent.change(screen.getByLabelText('שם'), { target: { value: 'Netflix' } })
    fireEvent.change(screen.getByLabelText('מחיר'), { target: { value: '54.90' } })
    fireEvent.click(screen.getByRole('button', { name: 'שמירה' }))

    await waitFor(() => expect(steps).toEqual(['sheet closed', 'message']))
  })
})

describe('home rows without a known charge day', () => {
  const gym = subscription({ name: 'חדר כושר', terms: [monthlyTerms('2025-01', 21900)], billingDay: 1 })
  const internet = subscription({ name: 'אינטרנט', terms: [monthlyTerms('2025-01', 9900)] })
  const insurance = subscription({ name: 'ביטוח דירה', terms: [yearlyTerms('2026-03', 60000)], renewalMonth: 3 })
  const gymClass = subscription({ name: 'שחייה', terms: [monthlyTerms('2027-01', 15000)], billingDay: 5 })

  async function openHome() {
    await seedRecords([gym, internet, insurance, gymClass])
    renderAt('/')
    await screen.findByText('₪368')
  }

  it('says בלי יום חיוב and puts the subscription last by date', async () => {
    await openHome()

    expect(lineOf('אינטרנט')).toBe('בלי יום חיוב')
    expect(rowNames().at(-1)).toBe('אינטרנט')
  })

  it('places a yearly one with no day at its renewal month, shown alone', async () => {
    await openHome()

    expect(lineOf('ביטוח דירה')).toBe('מרץ · ₪50 לחודש')
    expect(rowNames()).toEqual(['חדר כושר', 'שחייה', 'ביטוח דירה', 'אינטרנט'])
  })

  it('lists one that starts later with its month and leaves it out of the bar', async () => {
    await openHome()

    expect(lineOf('שחייה')).toBe('מתחיל ב־ינואר 2027')
    expect(rowOf('שחייה').querySelector('.share-dot')).toHaveClass('shade-other')
    expect(screen.getByRole('img', { name: /^חלוקת הסכום החודשי/ })).not.toHaveAccessibleName(/שחייה/)
    expect(screen.queryByRole('button', { name: /מנויים שהסתיימו/ })).not.toBeInTheDocument()
  })
})
