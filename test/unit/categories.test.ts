import { describe, expect, it } from 'vitest'
import { categoryChoices, paidWithChoices } from '../../src/domain/categories'
import { endSubscription } from '../../src/domain/periods'
import { monthlyTerms, subscription } from '../helpers/records'

describe('category choices', () => {
  it('are the ready five, then every category a subscription uses, ended ones included', () => {
    const used = subscription({ terms: [monthlyTerms('2025-01', 1000)], category: 'חדשות' })
    const ended = endSubscription(subscription({ terms: [monthlyTerms('2025-01', 1000)], category: 'אוכל' }), '2025-05')
    const ready = subscription({ terms: [monthlyTerms('2025-01', 1000)], category: 'בידור' })

    expect(categoryChoices([used, ended, ready])).toEqual(['בידור', 'כושר', 'תוכנה', 'תקשורת', 'ביטוח', 'אוכל', 'חדשות'])
  })
})

describe('"paid with" suggestions', () => {
  it('are the texts used before, once each', () => {
    const visa = subscription({ terms: [monthlyTerms('2025-01', 1000)], paidWith: 'ויזה 4821' })
    const sameVisa = subscription({ terms: [monthlyTerms('2025-01', 1000)], paidWith: 'ויזה 4821' })
    const none = subscription({ terms: [monthlyTerms('2025-01', 1000)] })

    expect(paidWithChoices([visa, sameVisa, none])).toEqual(['ויזה 4821'])
  })
})
