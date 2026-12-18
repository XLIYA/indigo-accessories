import { describe, it, expect } from 'vitest'
import { adjust, available, digits, same, steps } from './orders'
import { demoProducts } from '../../lib/demo-data'

const product = {
  ...demoProducts[0],
  stockQuantity: 3,
  variants: [
    { name: 'سبز', hex: '#00ff00', quantity: 1 },
    { name: 'آبی', hex: '#0000ff', quantity: 2 },
  ],
}
const line = { id: product.id, color: 'آبی', quantity: 2 }
describe('cart and inventory', () => {
  it('counts variants separately and restores stock when cancelled', () => {
    const [after] = adjust([product], [line])
    expect(available(after, 'آبی')).toBe(0)
    expect(available(after, 'سبز')).toBe(1)
    expect(after.stockQuantity).toBe(1)
    expect(adjust([after], [line], true)).toEqual([product])
    expect(same(line, { ...line, color: 'سبز' })).toBe(false)
  })
  it('rejects overselling a single color even if other colors are available', () => {
    expect(() => adjust([product], [{ ...line, quantity: 3 }])).toThrow()
    expect(available(product, 'قرمز')).toBe(0)
  })
  it('keeps unavailable items out of checkout', () => {
    expect(available({ ...product, inStock: false }, 'آبی')).toBe(0)
  })
  it('understands Arabic and Persian numerals', () => {
    expect(digits('۰۹۱۲٣٤٥٦٧٨٩')).toBe('09123456789')
  })
  it('does not reopen a cancelled order or cancel a shipment', () => {
    expect(steps.cancelled).toEqual([])
    expect(steps.shipped).toEqual(['delivered'])
  })
})
