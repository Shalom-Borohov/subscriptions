class MissingRecordError extends Error {
  constructor(kind: string, id: string) {
    super(`no ${kind} with id ${id}`)
    this.name = 'MissingRecordError'
  }
}

export function existing<Found>(found: Found | undefined, kind: string, id: string): Found {
  if (found === undefined) {
    throw new MissingRecordError(kind, id)
  }

  return found
}
