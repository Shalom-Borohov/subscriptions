import { describe, expect, it } from 'vitest'
import { subscriptionPath } from '../../src/navigation/paths'

describe("a subscription's path", () => {
  it('keeps an id from a backup inside one path segment', () => {
    expect(subscriptionPath('a/b?c')).toBe('/subscriptions/a%2Fb%3Fc')
  })
})
