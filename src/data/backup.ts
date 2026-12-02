import { strFromU8, strToU8, unzipSync, Zip, ZipDeflate } from 'fflate'
import { array, type InferOutput, literal, number, object, optional, parse, parseJson, pipe, string } from 'valibot'
import { dollarRateSchema, salarySchema, subscriptionSchema } from '../domain/types'
import { allTables, db } from './db'
import { readRawStoredData } from './rawStoredData'
import { allRecords } from './recordsContext'

const BACKUP_VERSION = 1

const DATA_FILE = 'data.json'

const ZIP_LEVEL = 6

const MEGABYTE = 1024 * 1024

const MAX_DATA_BYTES = 50 * MEGABYTE

export const MAX_BACKUP_FILE_BYTES = 100 * MEGABYTE

const backupFileSchema = pipe(
  string(),
  parseJson(),
  object({
    version: literal(BACKUP_VERSION),
    exportedAt: number(),
    subscriptions: array(subscriptionSchema),
    dollarRates: array(dollarRateSchema),
    salaries: optional(array(salarySchema), []),
  }),
)

export type ParsedBackup = InferOutput<typeof backupFileSchema>

type StoredRecords = Record<keyof Omit<ParsedBackup, 'version' | 'exportedAt'>, unknown[]>

function zipBackup(now: number, records: StoredRecords) {
  const chunks: Uint8Array<ArrayBuffer>[] = []

  const zip = new Zip((error, chunk) => {
    if (error) {
      throw error
    }

    chunks.push(chunk)
  })

  const entry = new ZipDeflate(DATA_FILE, { level: ZIP_LEVEL })

  zip.add(entry)
  entry.push(strToU8(JSON.stringify({ version: BACKUP_VERSION, exportedAt: now, ...records })), true)
  zip.end()

  return chunks
}

export const exportBackup = (now: number) =>
  db.transaction('r', allTables(), async () => zipBackup(now, await allRecords()))

const exportRawBackup = async (now: number) => zipBackup(now, await readRawStoredData())

export const exportStoredData = (now: number) => (db.hasFailed() ? exportRawBackup(now) : exportBackup(now))

class NotABackupError extends Error {
  constructor() {
    super(`the file has no ${DATA_FILE}`)
    this.name = 'NotABackupError'
  }
}

export function parseBackup(archive: Uint8Array): ParsedBackup {
  const dataFile = unzipSync(archive, {
    filter: ({ name, originalSize }) => name === DATA_FILE && originalSize <= MAX_DATA_BYTES,
  })[DATA_FILE]

  if (!dataFile) {
    throw new NotABackupError()
  }

  return parse(backupFileSchema, strFromU8(dataFile))
}

export const restoreBackup = (backup: ParsedBackup) =>
  db.transaction('rw', allTables(), async () => {
    await Promise.all(allTables().map((table) => table.clear()))
    await Promise.all([
      db.subscriptions.bulkAdd(backup.subscriptions),
      db.dollarRates.bulkAdd(backup.dollarRates),
      db.salaries.bulkAdd(backup.salaries),
    ])
  })
