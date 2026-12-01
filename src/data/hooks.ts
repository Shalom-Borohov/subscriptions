import { useContext } from 'react'
import { RecordsContext } from './recordsContext'

export function useRecords() {
  return useContext(RecordsContext)
}
