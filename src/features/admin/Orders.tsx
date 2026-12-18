import { Confirm, Button, Input, SelectField, Label } from '../../components/ui/Controls'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useCart } from '../cart/useCart'
import { digits, labels, steps } from '../cart/orders'
import { formatPrice, formatDate, formatNumber } from '../../lib/format'
import type { Status } from '../../lib/types'
import { Paged } from './Paged'
const states = Object.keys(labels) as Status[]
export function Orders() {
  const { orders, change, busy } = useCart(),
    [params, setParams] = useSearchParams()
  const payment = params.get('payment') || '',
    from = params.get('from') || '',
    until = params.get('until') || ''
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const q = params.get('q') || '',
    status = params.get('status') || ''
  const delayedQuery = useDebouncedValue(q)
  const { orderId } = useParams(),
    order = orders.find((o) => o.id === orderId)
  if (orderId)
    return (
      <>
        <Link className="text-link" to={'/admin/orders?' + params}>
          <ArrowRight /> سفارش‌ها
        </Link>
        {order ? (
          <>
            <div className="panel-tools">
              <h2>
                سفارش{' '}
                {order.id.startsWith('sample-') ? order.id.slice(-4) : order.id.slice(-8)}
              </h2>
              <span className={'chip ' + order.status}>{labels[order.status]}</span>
            </div>
            <div className="reports">
              <div className="paper">
                <h2>اقلام سفارش</h2>
                {order.items.map((l) => (
                  <div className="record" key={l.id + l.color}>
                    <img src={l.image} alt="" />
                    <div>
                      {l.name} {l.color} × {formatNumber(l.quantity)}
                    </div>
                    <b>{formatPrice(l.quantity * l.price)}</b>
                  </div>
                ))}
                <div className="spread stat">
                  جمع کل<b>{formatPrice(order.total)}</b>
                </div>
              </div>
              <div className="paper">
                <h2>تحویل</h2>
                <strong>{order.recipient}</strong>
                <p>{order.phone}</p>
                <p>{order.address}</p>
                {!order.address.includes('کد پستی ') &&
                  (order.delivery === 'morning' ? 'صبح، ۹ تا ۱۳' : 'عصر، ۱۵ تا ۱۹')}
                <p>پرداخت نمایشی · {order.payment === 'failed' ? 'ناموفق' : 'موفق'}</p>
              </div>
            </div>
            <div className="paper">
              <h2>روند سفارش</h2>
              {order.history.map((h) => (
                <div className="spread stat" key={h.at}>
                  {labels[h.status]}
                  <time>{new Date(h.at).toLocaleString('fa-IR')}</time>
                </div>
              ))}
              <div className="panel-tools">
                {steps[order.status].map((s) =>
                  s === 'cancelled' ? (
                    <Confirm
                      key={s}
                      title="سفارش لغو و موجودی بازگردانده شود؟"
                      onAccept={() => void change(order, s)}
                      trigger={
                        <Button disabled={busy} className="button button-ghost">
                          لغو سفارش
                        </Button>
                      }
                    />
                  ) : (
                    <Button
                      key={s}
                      disabled={busy}
                      className="button button-dark"
                      onClick={() => void change(order, s)}
                    >
                      {labels[s]}
                    </Button>
                  ),
                )}
              </div>
            </div>
          </>
        ) : (
          <p>سفارش پیدا نشد.</p>
        )}
      </>
    )
  const rows = orders.filter(
    (o) =>
      (!payment || payment === o.payment) &&
      (!from || new Date(o.created_at) >= new Date(from + 'T00:00:00')) &&
      (!until || new Date(o.created_at) <= new Date(until + 'T23:59:59.999')) &&
      (!status || o.status === status) &&
      digits([o.id, o.recipient, o.phone].join(' ')).includes(digits(delayedQuery.trim())),
  )
  return (
    <>
      <div className="panel-tools order-filters">
        <Input
          placeholder="نام، تلفن یا کد سفارش"
          value={q}
          onChange={(e) => filter('q', e.target.value)}
        />
        <SelectField
          aria-label="وضعیت"
          value={status}
          onChange={(e) => filter('status', e.target.value)}
        >
          <option value="">همه وضعیت‌ها</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {labels[s]}
            </option>
          ))}
        </SelectField>
        <SelectField
          aria-label="وضعیت پرداخت"
          value={payment}
          onChange={(e) => filter('payment', e.target.value)}
        >
          <option value="">همه پرداخت‌ها</option>
          <option value="paid">موفق</option>
          <option value="failed">ناموفق</option>
        </SelectField>
        <Label>
          از تاریخ
          <Input
            type="date"
            value={from}
            max={until}
            onChange={(e) => filter('from', e.target.value)}
          />
        </Label>
        <Label>
          تا تاریخ
          <Input
            type="date"
            value={until}
            min={from}
            onChange={(e) => filter('until', e.target.value)}
          />
        </Label>
        {params.size > 0 && <Button onClick={() => setParams({})}>پاک کردن فیلترها</Button>}
      </div>
      <div className="paper">
        <Paged
          rows={rows}
          key={params.toString()}
          render={(o) => (
            <Link key={o.id} className="record" to={'/admin/orders/' + o.id + '?' + params}>
              <div>
                <b>{o.recipient}</b>
                <small>
                  {o.id.startsWith('sample-') ? o.id.slice(-4) : o.id.slice(-8)} ·{' '}
                  {formatDate(o.created_at)}
                </small>
              </div>
              <b>{formatPrice(o.total)}</b>
              <small>{o.payment === 'failed' ? 'پرداخت ناموفق' : 'پرداخت موفق'}</small>
              <span className={'chip ' + o.status}>{labels[o.status]}</span>
              <ChevronLeft />
            </Link>
          )}
        />
      </div>
    </>
  )
}
