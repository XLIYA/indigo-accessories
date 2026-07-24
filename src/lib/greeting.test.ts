import { describe, expect, it } from 'vitest'
import { getGreeting } from './greeting'

describe('getGreeting', () => {
  it.each([
    [8, 'صبح بخیر نیلا'],
    [14, 'ظهر بخیر نیلا'],
    [20, 'شب بخیر نیلا'],
  ])('uses the browser hour %s for the greeting', (hour, expected) => {
    expect(getGreeting(hour, 'نیلا')).toBe(expected)
  })
})
