import { useEffect, useState } from 'react'
export function useDebouncedValue<T>(value: T, delay = 320) {
  const [stable, setStable] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setStable(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return stable
}
