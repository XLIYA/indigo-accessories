import { Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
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
    <LayoutUI.Box className="metrics">
      {[
        ['فروش نمایشی', formatPrice(amount)],
        ['سفارش‌ها', formatNumber(count)],
        ['محصولات', formatNumber(products)],
        ['موجودی ۵ عدد یا کمتر', formatNumber(low)],
      ].map(([label, n]) => (
        <Card as="article" key={label}>
          <LayoutUI.Text>{label}</LayoutUI.Text>
          <LayoutUI.Inline as="strong">{n}</LayoutUI.Inline>
        </Card>
      ))}
    </LayoutUI.Box>
  )
}
