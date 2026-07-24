import type { Product } from './types'

function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('fa')
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll('\u200c', ' ')
    .replace(/\s+/g, ' ')
}

export function searchProducts(
  products: Product[],
  rawQuery: string,
): Product[] {
  const query = normalize(rawQuery)
  if (!query) return products

  return products.filter((product) =>
    [
      product.name,
      ...product.tags,
      ...product.categories.map((category) => category.name),
    ].some((value) => normalize(value).includes(query)),
  )
}
