import { SelectField } from '../../components/ui/Controls'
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
      <div className="panel-tools">
        <h2>گزارش فروش</h2>
        <SelectField
          aria-label="بازه گزارش"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          {[7, 14, 30, 90].map((d) => (
            <option key={d} value={d}>
              {formatNumber(d)} روز اخیر
            </option>
          ))}
        </SelectField>
      </div>
      <DashboardCards
        amount={paid.reduce((a, o) => a + o.total, 0)}
        count={recent.length}
        products={products.length}
        low={low.length}
      />
      <div className="reports">
        <section className="paper">
          <h2>روند فروش</h2>
          {paid.length ? (
            <>
              <div className="bars">
                {amounts.map((d) => (
                  <div
                    key={d.date}
                    tabIndex={0}
                    aria-label={d.date + ' ' + formatPrice(d.amount)}
                    style={{ height: Math.max(1, (d.amount * 100) / max) + '%' }}
                  >
                    <span>
                      {d.date}
                      <br />
                      {formatPrice(d.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="spread">
                <small>{amounts[0].date}</small>
                <small>امروز</small>
              </div>
            </>
          ) : (
            <p>فروشی در این بازه ثبت نشده.</p>
          )}
        </section>
        <section className="paper">
          <h2>وضعیت سفارش‌ها</h2>
          {states.map((s) => (
            <Link className="spread stat" key={s} to={'/admin/orders?status=' + s}>
              <span className={'chip ' + s}>{labels[s]}</span>
              {formatNumber(recent.filter((o) => o.status === s).length)}
            </Link>
          ))}
        </section>
        <section className="paper">
          <h2>آخرین سفارش‌ها</h2>
          {orders.slice(0, 5).map((o) => (
            <Link className="spread stat" key={o.id} to={'/admin/orders/' + o.id}>
              {o.recipient}
              <b>{formatPrice(o.total)}</b>
            </Link>
          ))}
        </section>
        <section className="paper">
          <h2>نیاز به تأمین</h2>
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
                <b>{formatNumber(p.stockQuantity)} عدد</b>
              </Link>
            ))}
        </section>
      </div>
      <InstallAppCard />
    </>
  )
}
