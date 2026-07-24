import { describe, expect, it } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice', () => {
  it('formats a toman amount with Persian digits', () => {
    expect(formatPrice(1_450_000)).toBe('۱٬۴۵۰٬۰۰۰ تومان')
  })
})
