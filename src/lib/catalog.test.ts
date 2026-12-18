import { thumbnail } from './thumbnail'
import { describe, expect, it } from 'vitest'
import collection from './collection.json'
import { demoCategories, previewProducts } from './demo-data'

describe('کاتالوگ ایندیگو', () => {
  it('برای هر دسته محصول دارد و نشانی محصولات تکراری نیست', () => {
    const slugs = previewProducts.map((product) => product.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const { slug } of demoCategories) {
      expect(previewProducts.some((p) => p.categories.some((c) => c.slug === slug))).toBe(
        true,
      )
    }
  })

  it('keeps the showcase focused on women’s jewelry and accessories', () => {
    expect(
      previewProducts.some((p) => p.categories.some((c) => c.slug === 'watches')),
    ).toBe(false)
    expect(
      previewProducts.filter((p) => p.categories.some((c) => c.slug === 'necklaces'))
        .length,
    ).toBeGreaterThanOrEqual(9)
  })
  it('روی کارت فقط از نسخهٔ سبک عکس‌های محلی استفاده می‌کند', () => {
    for (const p of previewProducts) expect(thumbnail(p.images[0])).toMatch(/^\/thumbs\//)
    expect(thumbnail('https://example.com/image.jpg')).toBeUndefined()
    expect(thumbnail('/catalog/183-2.webp')).toBeUndefined()
  })

  it('عکس‌های هر محصول تازه مجزا است و در پروژه موجود است', () => {
    const assets = import.meta.glob('/public/catalog/*.webp')
    for (const { images } of collection.products) {
      expect(images.length).toBeGreaterThan(0)
      expect(new Set(images).size).toBe(images.length)
      for (const url of images) expect(assets['/public' + url]).toBeDefined()
    }
  })
})
