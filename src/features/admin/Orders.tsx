import { SearchField } from '../../components/SearchField'
import { Card } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { PersianDatePicker } from '../../components/PersianDatePicker'
import { CustomSelect } from '../../components/CustomSelect'
import { Confirm, Button } from '../../components/ui/Controls'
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
            <LayoutUI.Box className="panel-tools">
              <LayoutUI.Heading as="h2">
                سفارش{' '}
                {order.id.startsWith('sample-') ? order.id.slice(-4) : order.id.slice(-8)}
              </LayoutUI.Heading>
              <Badge className={'chip ' + order.status}>{labels[order.status]}</Badge>
            </LayoutUI.Box>
            <LayoutUI.Box className="reports">
              <Card className="paper">
                <LayoutUI.Heading as="h2">اقلام سفارش</LayoutUI.Heading>
                {order.items.map((l) => (
                  <LayoutUI.Box className="record" key={l.id + l.color}>
                    <LayoutUI.Image src={l.image} alt="" />
                    <LayoutUI.Box>
                      {l.name} {l.color} × {formatNumber(l.quantity)}
                    </LayoutUI.Box>
                    <LayoutUI.Inline as="b">
                      {formatPrice(l.quantity * l.price)}
                    </LayoutUI.Inline>
                  </LayoutUI.Box>
                ))}
                <LayoutUI.Box className="spread stat">
                  جمع کل<LayoutUI.Inline as="b">{formatPrice(order.total)}</LayoutUI.Inline>
                </LayoutUI.Box>
              </Card>
              <Card className="paper">
                <LayoutUI.Heading as="h2">تحویل</LayoutUI.Heading>
                <LayoutUI.Inline as="strong">{order.recipient}</LayoutUI.Inline>
                <LayoutUI.Paragraph>{order.phone}</LayoutUI.Paragraph>
                <LayoutUI.Paragraph>{order.address}</LayoutUI.Paragraph>
                {!order.address.includes('کد پستی ') &&
                  (order.delivery === 'morning' ? 'صبح، ۹ تا ۱۳' : 'عصر، ۱۵ تا ۱۹')}
                <LayoutUI.Paragraph>
                  پرداخت نمایشی · {order.payment === 'failed' ? 'ناموفق' : 'موفق'}
                </LayoutUI.Paragraph>
              </Card>
            </LayoutUI.Box>
            <Card className="paper">
              <LayoutUI.Heading as="h2">روند سفارش</LayoutUI.Heading>
              {order.history.map((h) => (
                <LayoutUI.Box className="spread stat" key={h.at}>
                  {labels[h.status]}
                  <LayoutUI.Timestamp>
                    {new Date(h.at).toLocaleString('fa-IR')}
                  </LayoutUI.Timestamp>
                </LayoutUI.Box>
              ))}
              <LayoutUI.Box className="panel-tools">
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
              </LayoutUI.Box>
            </Card>
          </>
        ) : (
          <LayoutUI.Paragraph>سفارش پیدا نشد.</LayoutUI.Paragraph>
        )}
      </>
    )
  const rows = orders.filter(
    (o) =>
      (!payment || payment === o.payment) &&
      (!from || new Date(o.created_at) >= new Date(from + 'T00:00:00+03:30')) &&
      (!until || new Date(o.created_at) <= new Date(until + 'T23:59:59.999+03:30')) &&
      (!status || o.status === status) &&
      digits([o.id, o.recipient, o.phone].join(' ')).includes(digits(delayedQuery.trim())),
  )
  return (
    <>
      <LayoutUI.Box className="panel-tools order-filters">
        <SearchField
          value={q}
          placeholder="نام، تلفن یا کد سفارش"
          onChange={(value) => filter('q', value)}
        />
        <CustomSelect
          hideLabel
          label="وضعیت"
          value={status}
          onChange={(v) => filter('status', v)}
          options={[
            { value: '', label: 'همه وضعیت‌ها' },
            ...states.map((s) => ({ value: s, label: labels[s] })),
          ]}
        />
        <CustomSelect
          hideLabel
          label="وضعیت پرداخت"
          value={payment}
          onChange={(v) => filter('payment', v)}
          options={[
            { value: '', label: 'همه پرداخت‌ها' },
            { value: 'paid', label: 'موفق' },
            { value: 'failed', label: 'ناموفق' },
          ]}
        />
        <PersianDatePicker
          label="از تاریخ"
          value={from}
          max={until}
          onChange={(v) => filter('from', v)}
        />
        <PersianDatePicker
          label="تا تاریخ"
          value={until}
          min={from}
          onChange={(v) => filter('until', v)}
        />
        {params.size > 0 && <Button onClick={() => setParams({})}>پاک کردن فیلترها</Button>}
      </LayoutUI.Box>
      <Card className="paper">
        <Paged
          rows={rows}
          key={params.toString()}
          render={(o) => (
            <Link key={o.id} className="record" to={'/admin/orders/' + o.id + '?' + params}>
              <LayoutUI.Box>
                <LayoutUI.Inline as="b">{o.recipient}</LayoutUI.Inline>
                <LayoutUI.Inline as="small">
                  {o.id.startsWith('sample-') ? o.id.slice(-4) : o.id.slice(-8)} ·{' '}
                  {formatDate(o.created_at)}
                </LayoutUI.Inline>
              </LayoutUI.Box>
              <LayoutUI.Inline as="b">{formatPrice(o.total)}</LayoutUI.Inline>
              <LayoutUI.Inline as="small">
                {o.payment === 'failed' ? 'پرداخت ناموفق' : 'پرداخت موفق'}
              </LayoutUI.Inline>
              <Badge className={'chip ' + o.status}>{labels[o.status]}</Badge>
              <ChevronLeft />
            </Link>
          )}
        />
      </Card>
    </>
  )
}
