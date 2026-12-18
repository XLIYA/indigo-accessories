import type { Product } from './types'

function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('fa')
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll('\u200c', ' ')
    .replace(/[\u064b-\u065f\u0640]/g, '')
    .replace(/\s+/g, ' ')
}

export function searchProducts(products: Product[], rawQuery: string): Product[] {
  const query = normalize(rawQuery)
  if (!query) return products

  const terms = query.split(' ')
  return products.filter((product) => {
    const values = [
      product.name,
      ...product.tags,
      ...product.categories.map((category) => category.name),
      ...product.specs.map((s) => s.value),
      ...(product.variants ?? []).map((v) => v.name),
    ].map(normalize)
    return terms.every((term) => values.some((value) => value.includes(term)))
  })
}
