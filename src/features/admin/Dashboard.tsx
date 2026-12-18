import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
import { CustomSelect } from '../../components/CustomSelect'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { labels } from '../cart/orders'
import { formatPrice, formatDate, formatNumber } from '../../lib/format'
import type { Status } from '../../lib/types'
import { DashboardCards } from './DashboardCards'
import { InstallAppCard } from '../pwa/InstallAppCard'
const states = Object.keys(labels) as Status[]
export function Dashboard() {
  const { orders } = useCart(),
    { products } = useStore()
  const [days, setDays] = useState(14),
    [now] = useState(Date.now)
  const cutoff = new Date(now)
  cutoff.setHours(0, 0, 0, 0)
  cutoff.setDate(cutoff.getDate() - days + 1)
  const recent = orders.filter((o) => new Date(o.created_at) >= cutoff),
    paid = recent.filter((o) => o.status !== 'cancelled')
  const amounts = Array.from({ length: days }, (_, i) => {
    const date = new Date(cutoff)
    date.setDate(date.getDate() + i)
    return {
      date: formatDate(date.toISOString()),
      amount: paid
        .filter((o) => new Date(o.created_at).toDateString() === date.toDateString())
        .reduce((a, o) => a + o.total, 0),
    }
  })
  const max = Math.max(1, ...amounts.map((d) => d.amount)),
    low = products.filter((p) => p.stockQuantity <= 5)
  return (
    <>
      <LayoutUI.Box className="panel-tools">
        <LayoutUI.Heading as="h2">گزارش فروش</LayoutUI.Heading>
        <CustomSelect
          hideLabel
          label="بازه گزارش"
          value={String(days)}
          onChange={(v) => setDays(Number(v))}
          options={[7, 14, 30, 90].map((d) => ({
            value: String(d),
            label: formatNumber(d) + ' روز اخیر',
          }))}
        />
      </LayoutUI.Box>
      <DashboardCards
        amount={paid.reduce((a, o) => a + o.total, 0)}
        count={recent.length}
        products={products.length}
        low={low.length}
      />
      <LayoutUI.Box className="reports">
        <Card as="section" className="paper">
          <LayoutUI.Heading as="h2">روند فروش</LayoutUI.Heading>
          {paid.length ? (
            <>
              <LayoutUI.Box className="bars">
                {amounts.map((d) => (
                  <LayoutUI.Box
                    key={d.date}
                    tabIndex={0}
                    aria-label={d.date + ' ' + formatPrice(d.amount)}
                    style={{ height: Math.max(1, (d.amount * 100) / max) + '%' }}
                  >
                    <LayoutUI.Text>
                      {d.date}
                      <LayoutUI.LineBreak />
                      {formatPrice(d.amount)}
                    </LayoutUI.Text>
                  </LayoutUI.Box>
                ))}
              </LayoutUI.Box>
              <LayoutUI.Box className="spread">
                <LayoutUI.Inline as="small">{amounts[0].date}</LayoutUI.Inline>
                <LayoutUI.Inline as="small">امروز</LayoutUI.Inline>
              </LayoutUI.Box>
            </>
          ) : (
            <LayoutUI.Paragraph>فروشی در این بازه ثبت نشده.</LayoutUI.Paragraph>
          )}
        </Card>
        <Card as="section" className="paper">
          <LayoutUI.Heading as="h2">وضعیت سفارش‌ها</LayoutUI.Heading>
          {states.map((s) => (
            <Link className="spread stat" key={s} to={'/admin/orders?status=' + s}>
              <Badge className={'chip ' + s}>{labels[s]}</Badge>
              {formatNumber(recent.filter((o) => o.status === s).length)}
            </Link>
          ))}
        </Card>
        <Card as="section" className="paper">
          <LayoutUI.Heading as="h2">آخرین سفارش‌ها</LayoutUI.Heading>
          {orders.slice(0, 5).map((o) => (
            <Link className="spread stat" key={o.id} to={'/admin/orders/' + o.id}>
              {o.recipient}
              <LayoutUI.Inline as="b">{formatPrice(o.total)}</LayoutUI.Inline>
            </Link>
          ))}
        </Card>
        <Card as="section" className="paper">
          <LayoutUI.Heading as="h2">نیاز به تأمین</LayoutUI.Heading>
          {low
            .toSorted((a, b) => a.stockQuantity - b.stockQuantity)
            .slice(0, 5)
            .map((p) => (
              <Link
                className="spread stat"
                to={'/admin/inventory?q=' + encodeURIComponent(p.name)}
                key={p.id}
              >
                {p.name}
                <LayoutUI.Inline as="b">
                  {formatNumber(p.stockQuantity)} عدد
                </LayoutUI.Inline>
              </Link>
            ))}
        </Card>
      </LayoutUI.Box>
      <InstallAppCard />
    </>
  )
}
