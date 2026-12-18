import { describe, expect, it } from 'vitest'
import { demoProducts, previewProducts } from './demo-data'
import { searchProducts } from './search'

describe('searchProducts', () => {
  it('matches a brand and a color across fields', () => {
    expect(searchProducts(previewProducts, 'بالنسياگا صورتی').map((p) => p.slug)).toEqual([
      'balenciaga-blush',
    ])
    expect(searchProducts(previewProducts, 'کروم هارتس').length).toBe(3)
  })
  it('matches precise product names', () => {
    expect(searchProducts(demoProducts, 'فیروزه')).toHaveLength(1)
  })

  it('matches category names and tags', () => {
    expect(searchProducts(demoProducts, 'گردنبند').length).toBeGreaterThan(0)
    expect(searchProducts(demoProducts, 'مروارید')).toHaveLength(1)
  })

  it('normalizes Persian and Arabic characters', () => {
    expect(searchProducts(demoProducts, 'يقه')).toEqual(searchProducts(demoProducts, 'یقه'))
  })
})
