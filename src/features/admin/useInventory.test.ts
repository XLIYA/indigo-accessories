import { it, expect } from 'vitest'
import { parseInventory } from './useInventory'
import { demoProducts } from '../../lib/demo-data'
const original = {
  ...demoProducts[0],
  variants: [
    { name: 'سبز', hex: '#00ff00', quantity: 1 },
    { name: 'آبی', hex: '#0000ff', quantity: 2 },
  ],
}
it('derives inventory from each variant and accepts Persian numerals', () => {
  expect(parseInventory({ original, fields: { price: '۲۵۰۰۰۰', q1: '۱۲' } })).toMatchObject(
    { stockQuantity: 13, price: 250000, inStock: true },
  )
  expect(parseInventory({ original, fields: { q0: '0', q1: '۰' } }).inStock).toBe(false)
})
it('keeps invalid drafts from overwriting inventory', () => {
  for (const price of ['', '0', '-3', '1.5', '233x'])
    expect(() => parseInventory({ original, fields: { price } })).toThrow()
})
