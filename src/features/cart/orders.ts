import type { Line, Product, Order, Status } from '../../lib/types'
export const labels = {
  pending: 'در انتظار بررسی',
  processing: 'در حال پردازش',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
}
export const steps: Record<Status, Status[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}
export type Shipping = Pick<
  Order,
  'recipient' | 'phone' | 'address' | 'delivery' | 'payment'
>
export const same = (a: Line, b: Line) => a.id === b.id && a.color === b.color
export function available(p: Product, color: string) {
  if (!p.inStock) return 0
  return p.variants?.length
    ? (p.variants.find((v) => v.name === color)?.quantity ?? 0)
    : p.stockQuantity
}
export function adjust(list: Product[], items: Line[], restore = false) {
  return list.map((p) => {
    const rows = items.filter((l) => l.id === p.id)
    if (!rows.length) return p
    const delta = (lines: Line[]) =>
      lines.reduce((n, l) => n + l.quantity, 0) * (restore ? 1 : -1)
    const stockQuantity = p.stockQuantity + delta(rows)
    const variants = p.variants?.map((v) => ({
      ...v,
      quantity: v.quantity + delta(rows.filter((l) => l.color === v.name)),
    }))
    if (stockQuantity < 0 || variants?.some((v) => v.quantity < 0))
      throw Error('موجودی کافی نیست')
    return { ...p, stockQuantity, variants, inStock: stockQuantity > 0 }
  })
}
export function digits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
}
export const sampleOrders = (products: Product[]): Order[] =>
  Array.from({ length: products.length ? 14 : 0 }, (_, i) => {
    const p = products[i % products.length],
      created_at = new Date(Date.now() - i * 86400000).toISOString()
    const status: Status =
      i === 0
        ? 'pending'
        : i === 1
          ? 'processing'
          : i === 2
            ? 'shipped'
            : i === 6
              ? 'cancelled'
              : 'delivered'
    return {
      id: 'sample-' + (1024 - i),
      user_id: 'example',
      recipient: ['ندا احمدی', 'سارا امینی', 'پروا رضایی'][i % 3],
      address: 'تهران، نشانی نمونه',
      phone: '۰۹۱۲•••••••',
      delivery: 'morning',
      payment: i === 6 ? 'failed' : 'paid',
      created_at,
      status,
      items: [
        {
          id: p.id,
          name: p.name,
          price: p.price,
          quantity: 1,
          color: '',
          image: p.images[0],
        },
      ],
      total: p.price,
      history: [{ status, at: created_at }],
    }
  })
