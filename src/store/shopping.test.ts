import { it, expect } from 'vitest'
import { basket, shoppingReducer as reduce, parseShopping, lifetime } from './shopping'
import { demoProducts } from '../lib/demo-data'
const line = { id: 'a', color: 'آبی', quantity: 4 }
const initial = reduce(undefined, basket.update({ line, max: 2, now: 1 }))
it('limits quantities and expires at 24 hours', () => {
  expect(initial.items[0].quantity).toBe(2)
  expect(reduce(initial, basket.expire(lifetime)).items).toHaveLength(1)
  expect(reduce(initial, basket.expire(lifetime + 1)).items).toEqual([])
})
it('recovers older baskets and discards malformed storage, duplicates and expired lines', () => {
  expect(parseShopping('{', 1).items).toEqual([])
  expect(
    parseShopping(
      JSON.stringify([
        line,
        line,
        null,
        { ...line, id: 'b', expiresAt: 1 },
        { ...line, id: 'c', quantity: -2 },
      ]),
      2,
    ).items,
  ).toEqual([{ ...line, expiresAt: 2 + lifetime }])
})
it('deducts a paid quantity exactly once, preserving later additions', () => {
  const settled = basket.settle({ id: 'order', items: [{ ...line, quantity: 1 }] })
  const once = reduce(initial, settled)
  expect(reduce(once, settled).items[0].quantity).toBe(1)
})
it('keeps three selections and unique recent items', () => {
  let state = initial
  for (const id of ['a', 'b', 'c', 'd']) state = reduce(state, basket.toggleCompare(id))
  expect(state.compare).toEqual(['a', 'b', 'c'])
  expect(reduce(reduce(state, basket.viewed('a')), basket.viewed('a')).recent).toEqual([
    'a',
  ])
})
it('respects revised variant stock and removed products', () => {
  const item = {
    ...demoProducts[0],
    id: 'a',
    inStock: true,
    variants: [{ name: line.color, hex: '#fff', quantity: 1 }],
  }
  expect(reduce(initial, basket.sync([item])).items[0].quantity).toBe(1)
  expect(reduce(initial, basket.sync([])).items).toEqual([])
})
