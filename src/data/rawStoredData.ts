import { db } from './db'

function requestResult<Result>(request: IDBRequest<Result>): Promise<Result> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function openAtStoredVersion(): Promise<IDBDatabase> {
  const request = indexedDB.open(db.name)

  request.onupgradeneeded = () => request.transaction?.abort()

  return requestResult(request)
}

export async function readRawStoredData() {
  const connection = await openAtStoredVersion()

  try {
    const storedNames = db.tables
      .map((table) => table.name)
      .filter((name) => connection.objectStoreNames.contains(name))

    const transaction = connection.transaction(storedNames, 'readonly')

    const readAll = (name: string): Promise<unknown[]> =>
      storedNames.includes(name) ? requestResult(transaction.objectStore(name).getAll()) : Promise.resolve([])

    const [subscriptions, dollarRates, salaries] = await Promise.all([
      readAll(db.subscriptions.name),
      readAll(db.dollarRates.name),
      readAll(db.salaries.name),
    ])

    return { subscriptions, dollarRates, salaries }
  } finally {
    connection.close()
  }
}
