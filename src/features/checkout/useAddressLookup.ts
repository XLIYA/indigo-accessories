import { useEffect, useRef, useState } from 'react'

type Point = [number, number]
type Status = 'idle' | 'loading' | 'ready' | 'error'

async function reverse([lat, lon]: Point, signal: AbortSignal) {
  const url = new URL('https://photon.komoot.io/reverse')
  url.searchParams.set('lat', String(lat))
  url.searchParams.set('lon', String(lon))
  url.searchParams.set('limit', '1')
  // Ask for local map names independently of the browser UI language.
  url.searchParams.set('lang', 'default')
  const response = await fetch(url, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Accept-Language': 'fa' },
  })
  if (!response.ok) throw Error()
  const { features } = await response.json()
  const first = features?.[0]?.properties
  if (!first) throw Error()
  // Do not insert a nearby shop or office name as the customer's address.
  const street = first.street || (first.type === 'street' ? first.name : null)
  const pieces = [
    first.city || first.county || first.state,
    first.district,
    first.locality,
    street,
    first.housenumber,
  ]
  const address = [
    ...new Set(pieces.filter((v): v is string => typeof v === 'string' && !!v.trim())),
  ]
    .join('، ')
    .slice(0, 220)
  if (!address) throw Error()
  return address
}

export function useAddressLookup(apply: (address: string) => void) {
  const current = useRef<AbortController | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  useEffect(
    () => () => {
      current.current?.abort()
      current.current = null
    },
    [],
  )
  function cancel() {
    current.current?.abort()
    current.current = null
    setStatus('idle')
  }
  async function lookup(point: Point) {
    current.current?.abort()
    const request = new AbortController()
    current.current = request
    setStatus('loading')
    const timer = setTimeout(() => request.abort(), 9000)
    try {
      const value = await reverse(point, request.signal)
      if (current.current !== request || request.signal.aborted) return
      apply(value)
      setStatus('ready')
    } catch {
      if (current.current === request) setStatus('error')
    } finally {
      clearTimeout(timer)
      if (current.current === request) current.current = null
    }
  }
  return { lookup, cancel, status }
}
