import { renderHook, act } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useAddressLookup } from './useAddressLookup'

afterEach(() => vi.unstubAllGlobals())
const point: [number, number] = [35.7, 51.4]
const response = (street: string) =>
  Response.json({ features: [{ properties: { city: 'تهران', name: 'کسب‌وکار', street } }] })
it('only inserts the street for the latest map click even if requests finish out of order', async () => {
  let resolve!: (r: Response) => void
  const first = new Promise<Response>((r) => {
    resolve = r
  })
  vi.stubGlobal(
    'fetch',
    vi.fn().mockReturnValueOnce(first).mockResolvedValueOnce(response('انقلاب')),
  )
  const apply = vi.fn()
  const { result } = renderHook(() => useAddressLookup(apply))
  await act(async () => {
    const pending = result.current.lookup(point)
    await result.current.lookup([35.71, 51.42])
    resolve(response('آزادی'))
    await pending
  })
  expect(apply).toHaveBeenCalledExactlyOnceWith('تهران، انقلاب')
  expect(result.current.status).toBe('ready')
})
it('keeps manual edits while a request is pending', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response('انقلاب')))
  const apply = vi.fn()
  const { result } = renderHook(() => useAddressLookup(apply))
  await act(async () => {
    const pending = result.current.lookup(point)
    result.current.cancel()
    await pending
  })
  expect(apply).not.toHaveBeenCalled()
  expect(result.current.status).toBe('idle')
})
it('allows retrying when there is no address', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ features: [] }))
      .mockResolvedValueOnce(response('آزادی')),
  )
  const apply = vi.fn()
  const { result } = renderHook(() => useAddressLookup(apply))
  await act(() => result.current.lookup(point))
  expect(result.current.status).toBe('error')
  expect(apply).not.toHaveBeenCalled()
  await act(() => result.current.lookup(point))
  expect(apply).toHaveBeenCalledWith('تهران، آزادی')
})
