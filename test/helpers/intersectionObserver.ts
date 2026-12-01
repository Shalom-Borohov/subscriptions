type ObservedEntry = { isIntersecting: boolean }

type ObserverCallback = (entries: ObservedEntry[]) => void

class FakeIntersectionObserver {
  private readonly callback: ObserverCallback

  constructor(callback: ObserverCallback) {
    this.callback = callback
  }

  observe() {
    this.callback([{ isIntersecting: true }])
  }

  unobserve() {}

  disconnect() {}

  takeRecords() {
    return []
  }
}

export function installIntersectionObserver() {
  Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: FakeIntersectionObserver })
}
