import { useId, useState } from 'react'
import { parsedRate, priceInMinorUnits } from '../domain/price'

const NO_TEXT = ''

export const isReadablePrice = (text: string) => priceInMinorUnits(text) !== undefined

export const isReadableRate = (text: string) => parsedRate(text) !== undefined

export function useFormatCheck(isReadable: (text: string) => boolean) {
  const problemId = useId()
  const [isProblemShown, setProblemShown] = useState(false)
  const isBlankOrReadable = (text: string) => text.trim() === NO_TEXT || isReadable(text)

  return {
    problemId,
    isProblemShown,
    checkOnLeave: (text: string) => setProblemShown(!isBlankOrReadable(text)),
    clearWhenReadable: (text: string) => {
      if (isBlankOrReadable(text)) {
        setProblemShown(false)
      }
    },
  }
}
