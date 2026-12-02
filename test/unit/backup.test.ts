import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { beforeEach, describe, expect, it } from 'vitest'
import { exportBackup, parseBackup, restoreBackup } from '../../src/data/backup'
import { setDollarRate } from '../../src/data/ratesRepo'
import { allRecords } from '../../src/data/recordsContext'
import { setSalary } from '../../src/data/salaryRepo'
import { addSubscription } from '../../src/data/subscriptionsRepo'
import { resetDb } from '../helpers/db'
import { dollarRate, monthlyTerms, salary } from '../helpers/records'

const NOW = new Date(2026, 10, 30, 10, 0).getTime()

const DATA_FILE = 'data.json'

const archiveOf = (data: object) => zipSync({ [DATA_FILE]: strToU8(JSON.stringify(data)) })

const joined = (chunks: Uint8Array[]) => {
  const archive = new Uint8Array(chunks.reduce((length, chunk) => length + chunk.length, 0))

  chunks.reduce((offset, chunk) => {
    archive.set(chunk, offset)

    return offset + chunk.length
  }, 0)

  return archive
}

beforeEach(resetDb)

describe('the backup file', () => {
  it('holds every subscription, dollar rate and salary in one data.json', async () => {
    await addSubscription({ name: 'Netflix', terms: monthlyTerms('2024-03', 4690) })
    await setDollarRate(dollarRate('2026-01', 3.7))
    await setSalary(salary('2026-11', 14000))

    const data = JSON.parse(strFromU8(unzipSync(joined(await exportBackup(NOW)))[DATA_FILE]))

    expect(data).toMatchObject({
      version: 1,
      exportedAt: NOW,
      dollarRates: [dollarRate('2026-01', 3.7)],
      salaries: [salary('2026-11', 14000)],
    })
    expect(data.subscriptions).toHaveLength(1)
  })

  it('restores into the same records, replacing what was there', async () => {
    await addSubscription({ name: 'Netflix', terms: monthlyTerms('2024-03', 4690) })
    await setDollarRate(dollarRate('2026-01', 3.7))
    await setSalary(salary('2026-11', 14000))

    const before = await allRecords()
    const backup = parseBackup(joined(await exportBackup(NOW)))

    await resetDb()
    await addSubscription({ name: 'Spotify', terms: monthlyTerms('2023-05', 2390) })
    await restoreBackup(backup)

    expect(await allRecords()).toEqual(before)
  })

  it('restores a backup from before salaries with no salary', async () => {
    await setSalary(salary('2026-11', 14000))

    const backupWithoutSalaries = {
      version: 1,
      exportedAt: NOW,
      subscriptions: [],
      dollarRates: [dollarRate('2026-01', 3.7)],
    }

    await restoreBackup(parseBackup(archiveOf(backupWithoutSalaries)))

    expect(await allRecords()).toEqual({ subscriptions: [], dollarRates: [dollarRate('2026-01', 3.7)], salaries: [] })
  })

  it('refuses a salary that is not whole shekels', () => {
    const withAgorot = {
      version: 1,
      exportedAt: NOW,
      subscriptions: [],
      dollarRates: [],
      salaries: [{ fromMonth: '2026-11', amountInMinorUnits: 1400050 }],
    }

    expect(() => parseBackup(archiveOf(withAgorot))).toThrow()
  })

  it('refuses a file with no data.json', () => {
    expect(() => parseBackup(zipSync({ 'other.txt': strToU8('hello') }))).toThrow()
  })

  it('refuses a data.json whose records break the rules', () => {
    const broken = { version: 1, exportedAt: NOW, subscriptions: [{ id: 'x', name: '', terms: [], periods: [] }], dollarRates: [] }

    expect(() => parseBackup(archiveOf(broken))).toThrow()
  })
})
