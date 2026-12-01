import { parse } from 'valibot'
import { type DollarRate, dollarRateSchema } from '../domain/types'
import { db } from './db'

export const setDollarRate = (rate: DollarRate) => db.dollarRates.put(parse(dollarRateSchema, rate))
