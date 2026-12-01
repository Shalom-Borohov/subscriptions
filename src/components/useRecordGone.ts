import { useEffect, useState } from 'react'

const NEW_RECORD_GRACE_MS = 400

export function useRecordGone(isFound: boolean, isLoaded: boolean) {
  const [wasSeen, setSeen] = useState(false)
  const [isGraceOver, setGraceOver] = useState(false)

  if (isFound && !wasSeen) {
    setSeen(true)
  }

  useEffect(() => {
    const timer = setTimeout(() => setGraceOver(true), NEW_RECORD_GRACE_MS)

    return () => clearTimeout(timer)
  }, [])

  return isLoaded && !isFound && (wasSeen || isGraceOver)
}
