import { describe, expect, it } from 'vitest'
import collection from './collection.json'
import { demoCategories, previewProducts } from './demo-data'

describe('کاتالوگ ایندیگو', () => {
  it('برای هر دسته محصول دارد و نشانی محصولات تکراری نیست', () => {
    const slugs = previewProducts.map((product) => product.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const { slug } of demoCategories) {
      expect(previewProducts.some((p) => p.categories.some((c) => c.slug === slug))).toBe(true)
    }
  })

  it('عکس‌های هر محصول تازه مجزا است و در پروژه موجود است', () => {
    const assets = import.meta.glob('/public/catalog/*.webp')
    for (const { images } of collection.products) {
      expect(new Set(images).size).toBeGreaterThanOrEqual(3)
      for (const url of images) expect(assets['/public' + url]).toBeDefined()
    }
  })
})
