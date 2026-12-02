import { parse } from 'valibot'
import { type Salary, salarySchema } from '../domain/types'
import { db } from './db'

export const setSalary = (salary: Salary) => db.salaries.put(parse(salarySchema, salary))
