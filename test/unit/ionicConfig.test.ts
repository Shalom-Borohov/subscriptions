import { afterEach, describe, expect, it, vi } from 'vitest'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const mediaMatching = (matchedQuery: string) => (query: string) => ({ matches: query === matchedQuery, media: query })

async function freshConfig() {
  vi.resetModules()

  return (await import('../../src/ionicConfig')).IONIC_CONFIG
}

describe('the Ionic config', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('turns page and sheet animations off when the phone asks for reduced motion', async () => {
    vi.stubGlobal('matchMedia', mediaMatching(REDUCED_MOTION_QUERY))

    expect(await freshConfig()).toMatchObject({ animated: false })
  })

  it('keeps them on otherwise', async () => {
    vi.stubGlobal('matchMedia', mediaMatching('none'))

    expect(await freshConfig()).toMatchObject({ animated: true })
  })
})
