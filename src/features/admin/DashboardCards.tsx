import { formatPrice, formatNumber } from '../../lib/format'
export function DashboardCards({
  amount,
  count,
  products,
  low,
}: {
  amount: number
  count: number
  products: number
  low: number
}) {
  return (
    <div className="metrics">
      {[
        ['فروش نمایشی', formatPrice(amount)],
        ['سفارش‌ها', formatNumber(count)],
        ['محصولات', formatNumber(products)],
        ['موجودی ۵ عدد یا کمتر', formatNumber(low)],
      ].map(([label, n]) => (
        <article key={label}>
          <span>{label}</span>
          <strong>{n}</strong>
        </article>
      ))}
    </div>
  )
}
