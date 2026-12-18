import { useSearchParams } from 'react-router-dom'
import { digits } from '../features/cart/orders'

export function usePriceRange(ceiling: number) {
  const [params, setParams] = useSearchParams()
  const read = (key: string, fallback: number) => {
    const text = digits(params.get(key) ?? '').trim()
    const n = Number(text)
    return text && Number.isFinite(n)
      ? Math.min(ceiling, Math.max(0, Math.round(n)))
      : fallback
  }
  const a = read('min', 0),
    b = read('max', ceiling)
  const min = Math.min(a, b),
    max = Math.max(a, b)
  function change([low, high]: number[]) {
    const next = new URLSearchParams(params)
    if (low > 0) next.set('min', String(low))
    else next.delete('min')
    if (high < ceiling) next.set('max', String(high))
    else next.delete('max')
    setParams(next, { replace: true })
  }
  return { min, max, ceiling, change, active: min > 0 || max < ceiling }
}
