import { useEffect, useState } from 'react'

/** Brief simulated request state so skeleton loaders are exercised in the demo. */
export function useMockLoading(key: string | number = 'initial', delay = 220): boolean {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), delay)
    return () => window.clearTimeout(timer)
  }, [key, delay])
  return loading
}
