import { it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDebouncedValue } from './useDebouncedValue'
it('only commits the latest query after a pause', () => {
  vi.useFakeTimers()
  try {
    const { result, rerender, unmount } = renderHook(
      (term: string) => useDebouncedValue(term, 280),
      { initialProps: '' },
    )
    rerender('ع')
    act(() => vi.advanceTimersByTime(270))
    rerender('عینک')
    act(() => vi.advanceTimersByTime(279))
    expect(result.current).toBe('')
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('عینک')
    unmount()
  } finally {
    vi.useRealTimers()
  }
})
