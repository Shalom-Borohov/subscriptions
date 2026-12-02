import { beforeEach, describe, expect, it } from 'vitest'
import { setDollarRate } from '../../src/data/ratesRepo'
import { allRecords } from '../../src/data/recordsContext'
import { setSalary } from '../../src/data/salaryRepo'
import { addSubscription, deleteSubscription, updateSubscription } from '../../src/data/subscriptionsRepo'
import { endSubscription } from '../../src/domain/periods'
import { changeTerms } from '../../src/domain/terms'
import { resetDb } from '../helpers/db'
import { dollarRate, monthlyTerms, salary, yearlyTerms } from '../helpers/records'

beforeEach(resetDb)

describe('subscriptions on the device', () => {
  it('adds one that starts in the month of its first price', async () => {
    const subscriptionId = await addSubscription({ name: '  Netflix ', terms: monthlyTerms('2024-03', 4690), billingDay: 3 })
    const { subscriptions } = await allRecords()

    expect(subscriptions).toEqual([
      {
        id: subscriptionId,
        name: 'Netflix',
        terms: [monthlyTerms('2024-03', 4690)],
        periods: [{ startMonth: '2024-03' }],
        billingDay: 3,
      },
    ])
  })

  it('adds one that already ended with its last month', async () => {
    await addSubscription({ name: 'Netflix', terms: monthlyTerms('2025-11', 4690), endMonth: '2026-08' })

    expect((await allRecords()).subscriptions[0].periods).toEqual([{ startMonth: '2025-11', endMonth: '2026-08' }])
  })

  it('refuses a last month before the start month', async () => {
    await expect(
      addSubscription({ name: 'Netflix', terms: monthlyTerms('2025-11', 4690), endMonth: '2025-10' }),
    ).rejects.toThrow()
  })

  it('lets two subscriptions share a name', async () => {
    await addSubscription({ name: 'ביטוח', terms: monthlyTerms('2025-01', 5000) })
    await addSubscription({ name: 'ביטוח', terms: monthlyTerms('2025-01', 9000) })

    expect((await allRecords()).subscriptions).toHaveLength(2)
  })

  it('refuses a yearly one without a renewal month', async () => {
    await expect(
      addSubscription({ name: 'ביטוח', terms: yearlyTerms('2025-01', 94800) }),
    ).rejects.toThrow()
  })

  it('refuses a name, category, "paid with" or note longer than its field allows', async () => {
    const terms = monthlyTerms('2025-01', 2390)

    await expect(addSubscription({ name: 'א'.repeat(81), terms })).rejects.toThrow()
    await expect(addSubscription({ name: 'Spotify', category: 'א'.repeat(41), terms })).rejects.toThrow()
    await expect(addSubscription({ name: 'Spotify', paidWith: 'א'.repeat(41), terms })).rejects.toThrow()
    await expect(addSubscription({ name: 'Spotify', note: 'א'.repeat(1001), terms })).rejects.toThrow()
    await expect(addSubscription({ name: 'א'.repeat(80), note: 'א'.repeat(1000), terms })).resolves.toBeTypeOf('string')
  })

  it('stores the first dollar rate together with the first dollar subscription', async () => {
    await addSubscription({ name: 'Claude', terms: monthlyTerms('2025-06', 2000, 'USD') }, dollarRate('2026-11', 3.7))

    expect((await allRecords()).dollarRates).toEqual([dollarRate('2026-11', 3.7)])
  })

  it('saves a change made through the domain rules', async () => {
    const subscriptionId = await addSubscription({ name: 'Netflix', terms: monthlyTerms('2024-03', 4690) })

    await updateSubscription(subscriptionId, (subscription) => changeTerms(subscription, monthlyTerms('2026-08', 5490)))
    await updateSubscription(subscriptionId, (subscription) => endSubscription(subscription, '2026-11'))

    const [stored] = (await allRecords()).subscriptions

    expect(stored.terms.map(({ amountInMinorUnits }) => amountInMinorUnits)).toEqual([4690, 5490])
    expect(stored.periods).toEqual([{ startMonth: '2024-03', endMonth: '2026-11' }])
  })

  it('deletes one', async () => {
    const subscriptionId = await addSubscription({ name: 'Netflix', terms: monthlyTerms('2024-03', 4690) })

    await deleteSubscription(subscriptionId)

    expect((await allRecords()).subscriptions).toEqual([])
  })
})

describe('the dollar rate', () => {
  it('replaces the rate of the same month and keeps earlier ones', async () => {
    await setDollarRate(dollarRate('2026-01', 3.7))
    await setDollarRate(dollarRate('2026-11', 3.65))
    await setDollarRate(dollarRate('2026-11', 3.6))

    expect((await allRecords()).dollarRates).toEqual([dollarRate('2026-01', 3.7), dollarRate('2026-11', 3.6)])
  })
})

describe('the salary', () => {
  it('replaces the salary of the same month and keeps earlier ones', async () => {
    await setSalary(salary('2026-03', 12000))
    await setSalary(salary('2026-11', 13000))
    await setSalary(salary('2026-11', 14000))

    expect((await allRecords()).salaries).toEqual([salary('2026-03', 12000), salary('2026-11', 14000)])
  })

  it('refuses a salary above a million shekels', () => {
    expect(() => setSalary(salary('2026-11', 1000001))).toThrow()
  })
})
