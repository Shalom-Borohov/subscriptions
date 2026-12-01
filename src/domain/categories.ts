import { compareNames } from './names'
import type { Subscription } from './types'

const READY_CATEGORIES = ['בידור', 'כושר', 'תוכנה', 'תקשורת', 'ביטוח'] as const

const usedTexts = (texts: (string | undefined)[]) =>
  [...new Set(texts.filter((text) => text !== undefined))].sort(compareNames)

export function categoryChoices(subscriptions: readonly Subscription[]): string[] {
  const readyCategories: readonly string[] = READY_CATEGORIES

  return [
    ...readyCategories,
    ...usedTexts(subscriptions.map(({ category }) => category)).filter((category) => !readyCategories.includes(category)),
  ]
}

export const paidWithChoices = (subscriptions: readonly Subscription[]) =>
  usedTexts(subscriptions.map(({ paidWith }) => paidWith))
