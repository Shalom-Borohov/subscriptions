import { monthSpreadOf } from './cost'
import type { MonthKey } from './month'
import { compareNames } from './names'
import type { DollarRate, Subscription } from './types'

const SHADES = ['darkest', 'dark', 'middle', 'light', 'lightest'] as const

type Shade = (typeof SHADES)[number]

const LIGHTEST_SHADE_PLACE = SHADES.length - 1

export type BarPiece = {
  subscriptionId: string
  subscriptionName: string
  share: number
  shade: Shade
}

export const byName = (first: Subscription, second: Subscription) => compareNames(first.name, second.name)

export function barPieces(subscriptions: readonly Subscription[], month: MonthKey, rates: readonly DollarRate[]) {
  const costs = subscriptions
    .map((subscription) => ({ subscription, twelfths: monthSpreadOf(subscription, month, rates).twelfths }))
    .filter(({ twelfths }) => twelfths > 0)
    .sort((first, second) => second.twelfths - first.twelfths || byName(first.subscription, second.subscription))

  const total = costs.reduce((sum, { twelfths }) => sum + twelfths, 0)

  return costs.map(
    ({ subscription, twelfths }, place): BarPiece => ({
      subscriptionId: subscription.id,
      subscriptionName: subscription.name,
      share: twelfths / total,
      shade: SHADES[Math.min(place, LIGHTEST_SHADE_PLACE)],
    }),
  )
}
