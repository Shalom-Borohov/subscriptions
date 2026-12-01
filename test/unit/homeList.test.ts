import { describe, expect, it } from 'vitest'
import { endedSubscriptions, homeEntries, homeTotal, orderedEntries } from '../../src/domain/homeList'
import { perMonthShekels } from '../../src/domain/money'
import { endSubscription } from '../../src/domain/periods'
import { dollarRate, monthlyTerms, subscription, yearlyTerms } from '../helpers/records'

const today = '2026-11-30'

const rates = [dollarRate('2026-01', 3.7)]

const gym = subscription({ name: 'חדר כושר', terms: [monthlyTerms('2025-01', 21900)], billingDay: 1 })
const insurance = subscription({
  name: 'ביטוח דירה',
  terms: [yearlyTerms('2026-03', 94800)],
  renewalMonth: 3,
  billingDay: 14,
})
const claude = subscription({ name: 'Claude', terms: [monthlyTerms('2025-06', 2000, 'USD')], billingDay: 18 })
const netflix = subscription({ name: 'Netflix', terms: [monthlyTerms('2024-03', 5490)], billingDay: 3 })
const youtube = subscription({ name: 'YouTube Premium', terms: [monthlyTerms('2026-09', 2790)], billingDay: 22 })
const spotify = subscription({ name: 'Spotify', terms: [monthlyTerms('2023-05', 2390)], billingDay: 12 })
const icloud = subscription({ name: 'iCloud+', terms: [monthlyTerms('2026-06', 1190)], billingDay: 7 })

const sample = [gym, insurance, claude, netflix, youtube, spotify, icloud]

const namesOf = (entries: { subscription: { name: string } }[]) => entries.map(({ subscription }) => subscription.name)

describe('home ordered by date', () => {
  it('lists the next charge first, yearly ones at their renewal', () => {
    const entries = orderedEntries(homeEntries(sample, today, rates), 'date')

    expect(namesOf(entries)).toEqual([
      'חדר כושר',
      'Netflix',
      'iCloud+',
      'Spotify',
      'Claude',
      'YouTube Premium',
      'ביטוח דירה',
    ])
  })

  it('puts subscriptions without a billing day last, by name', () => {
    const noDayB = subscription({ name: 'בית', terms: [monthlyTerms('2025-01', 1000)] })
    const noDayA = subscription({ name: 'אינטרנט', terms: [monthlyTerms('2025-01', 1000)] })
    const entries = orderedEntries(homeEntries([noDayB, gym, noDayA], today, rates), 'date')

    expect(namesOf(entries)).toEqual(['חדר כושר', 'אינטרנט', 'בית'])
  })
})

describe('home ordered by price', () => {
  it('puts the most expensive per month first, a yearly one at its monthly figure', () => {
    const entries = orderedEntries(homeEntries(sample, today, rates), 'price')

    expect(namesOf(entries)).toEqual([
      'חדר כושר',
      'ביטוח דירה',
      'Claude',
      'Netflix',
      'YouTube Premium',
      'Spotify',
      'iCloud+',
    ])
  })

  it('orders equal prices by name', () => {
    const second = subscription({ name: 'בית', terms: [monthlyTerms('2025-01', 1000)] })
    const first = subscription({ name: 'אינטרנט', terms: [monthlyTerms('2025-01', 1000)] })

    expect(namesOf(orderedEntries(homeEntries([second, first], today, rates), 'price'))).toEqual(['אינטרנט', 'בית'])
  })
})

describe('the bar', () => {
  it('gives the four largest their own shades and the rest the lightest', () => {
    const entries = orderedEntries(homeEntries(sample, today, rates), 'price')

    expect(entries.map(({ piece }) => piece?.shade)).toEqual([
      'darkest',
      'dark',
      'middle',
      'light',
      'lightest',
      'lightest',
      'lightest',
    ])
  })

  it('sizes each piece by its share of the month', () => {
    const [gymEntry] = orderedEntries(homeEntries(sample, today, rates), 'price')

    expect(gymEntry.piece?.share).toBeCloseTo(0.446, 3)
  })
})

describe('what home counts', () => {
  it('lists a subscription that starts later, with no piece of the bar and out of the total', () => {
    const future = subscription({ name: 'Disney+', terms: [monthlyTerms('2027-01', 3990)], billingDay: 5 })
    const [, futureEntry] = orderedEntries(homeEntries([gym, future], today, rates), 'date')

    expect(futureEntry.piece).toBeUndefined()
    expect(futureEntry.startsIn).toBe('2027-01')
    expect(perMonthShekels(homeTotal([gym, future], today, rates))).toBe(219)
  })

  it('leaves out an ended subscription even while its last month runs', () => {
    const ended = endSubscription(netflix, '2026-11')

    expect(namesOf(homeEntries([gym, ended], today, rates))).toEqual(['חדר כושר'])
    expect(perMonthShekels(homeTotal([gym, ended], today, rates))).toBe(219)
  })
})

describe('the ended list', () => {
  it('lists the latest end month first, and the same end month by name', () => {
    const ended = endedSubscriptions([
      endSubscription(spotify, '2025-04'),
      gym,
      endSubscription(netflix, '2026-10'),
      endSubscription(claude, '2026-10'),
      endSubscription(icloud, '2026-11'),
    ])

    expect(ended.map(({ name }) => name)).toEqual(['iCloud+', 'Claude', 'Netflix', 'Spotify'])
  })
})
