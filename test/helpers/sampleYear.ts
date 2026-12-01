import { endSubscription } from '../../src/domain/periods'
import { changeTerms } from '../../src/domain/terms'
import { dollarRate, monthlyTerms, subscription, yearlyTerms } from './records'

export const SAMPLE_TODAY = '2026-11-30'

export const SAMPLE_NOW = new Date(2026, 10, 30, 10, 0).getTime()

export const SAMPLE_THIS_MONTH = '2026-11'

export const sampleRates = [dollarRate('2025-06', 3.7)]

export const sampleGym = subscription({
  name: 'חדר כושר',
  terms: [monthlyTerms('2025-01', 21900)],
  billingDay: 1,
  category: 'כושר',
})

export const sampleInsurance = subscription({
  name: 'ביטוח דירה',
  terms: [yearlyTerms('2026-03', 94800)],
  renewalMonth: 3,
  billingDay: 14,
  category: 'ביטוח',
})

export const sampleClaude = subscription({
  name: 'Claude',
  terms: [monthlyTerms('2025-06', 2000, 'USD')],
  billingDay: 18,
  category: 'תוכנה',
})

export const sampleNetflix = changeTerms(
  subscription({
    name: 'Netflix',
    terms: [monthlyTerms('2024-03', 4690)],
    billingDay: 3,
    category: 'בידור',
    paidWith: 'ויזה 4821',
  }),
  monthlyTerms('2026-08', 5490),
)

export const sampleYoutube = subscription({
  name: 'YouTube Premium',
  terms: [monthlyTerms('2026-09', 2790)],
  billingDay: 22,
  category: 'בידור',
})

export const sampleSpotify = subscription({
  name: 'Spotify',
  terms: [monthlyTerms('2023-05', 2390)],
  billingDay: 12,
  category: 'בידור',
})

export const sampleIcloud = subscription({
  name: 'iCloud+',
  terms: [monthlyTerms('2026-06', 1190)],
  billingDay: 7,
  category: 'תוכנה',
})

export const sampleAppleTv = endSubscription(
  subscription({ name: 'Apple TV+', terms: [monthlyTerms('2025-02', 2190)], billingDay: 9, category: 'בידור' }),
  '2026-10',
)

export const sampleSubscriptions = [
  sampleGym,
  sampleInsurance,
  sampleClaude,
  sampleNetflix,
  sampleYoutube,
  sampleSpotify,
  sampleIcloud,
  sampleAppleTv,
]
