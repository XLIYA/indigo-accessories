import { describe, expect, it } from 'vitest'
import { addSpec, canAccessAdmin } from './admin-utils'

describe('admin utilities', () => {
  it('allows only the admin role', () => {
    expect(canAccessAdmin({ role: 'user' })).toBe(false)
    expect(canAccessAdmin({ role: 'admin' })).toBe(true)
  })

  it('adds a complete flexible specification', () => {
    expect(addSpec([], { key: 'جنس', value: 'استیل' })).toEqual([
      { key: 'جنس', value: 'استیل' },
    ])
  })
})
