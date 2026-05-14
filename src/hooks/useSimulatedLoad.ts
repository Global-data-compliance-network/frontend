import { useEffect, useState } from 'react'

export function useSimulatedLoad(delayMs: number = 800) {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), delayMs)
    return () => window.clearTimeout(t)
  }, [delayMs])

  return loaded
}
