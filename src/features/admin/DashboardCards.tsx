import { Boxes, Eye, PackageX, Tags } from 'lucide-react'
import type { DashboardMetrics } from '../../lib/types'
import { formatNumber } from '../../lib/format'

export function DashboardCards({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    { label: 'محصول‌ها', value: metrics.products, icon: Boxes, tone: 'lime' },
    { label: 'دسته‌ها', value: metrics.categories, icon: Tags, tone: 'periwinkle' },
    { label: 'ناموجود', value: metrics.outOfStock, icon: PackageX, tone: 'pink' },
    { label: 'کل بازدید', value: metrics.totalViews, icon: Eye, tone: 'ink' },
  ]

  return (
    <div className="dashboard-cards">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article className={`dashboard-card tone-${tone}`} key={label}>
          <Icon />
          <span>{label}</span>
          <strong>{formatNumber(value)}</strong>
        </article>
      ))}
    </div>
  )
}
