import { Card } from '../../components/ui/card'
import { Empty } from '../../components/ui/empty'
import * as LayoutUI from '../../components/ui/layout'
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '../../components/ui/collapsible'
import { OrdersLoading } from '../../components/ui/Loading'
import { Confirm, Button } from '../../components/ui/Controls'
import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { formatPrice, formatNumber, formatDate } from '../../lib/format'
import { available, labels } from './orders'
import { useCart } from './useCart'

export function CartPage() {
  const { cart, update, clear, busy } = useCart()
  const { products, profile } = useStore()
  const total = cart.reduce(
    (n, l) => n + l.quantity * (products.find((p) => p.id === l.id)?.price ?? 0),
    0,
  )
  const invalid = cart.some((l) => {
    const p = products.find((p) => p.id === l.id)
    return !p || l.quantity > available(p, l.color)
  })
  return (
    <LayoutUI.Region as="section" className="shell basket">
      <LayoutUI.Heading as="h1">سبد خرید</LayoutUI.Heading>
      {!cart.length ? (
        <Empty className="empty-state">
          <ShoppingBag size={56} />
          <LayoutUI.Heading as="h2">سبدت خالیه</LayoutUI.Heading>
          <Link className="button button-dark" to="/shop">
            انتخاب محصول
          </Link>
        </Empty>
      ) : (
        <LayoutUI.Box className="basket-grid">
          <LayoutUI.Box>
            {cart.map((l) => {
              const p = products.find((p) => p.id === l.id),
                cap = p ? available(p, l.color) : 0

              return (
                <Card as="article" className="basket-item" key={l.id + l.color}>
                  {p && <LayoutUI.Image src={p.images[0]} alt="" />}
                  <LayoutUI.Box>
                    <LayoutUI.Heading as="h3">
                      {p ? (
                        <Link to={'/product/' + p.slug}>{p.name}</Link>
                      ) : (
                        'محصول حذف شده'
                      )}
                    </LayoutUI.Heading>
                    {l.color} {p && formatPrice(p.price * l.quantity)}
                    {l.quantity > cap && (
                      <LayoutUI.Paragraph role="alert">موجودی کافی نیست</LayoutUI.Paragraph>
                    )}
                    <LayoutUI.Box className="counter">
                      <Button
                        aria-label="افزایش"
                        disabled={busy || l.quantity >= cap}
                        onClick={() => update({ ...l, quantity: l.quantity + 1 })}
                      >
                        <Plus />
                      </Button>
                      {formatNumber(l.quantity)}
                      <Button
                        aria-label="کاهش"
                        disabled={busy || l.quantity === 1}
                        onClick={() => update({ ...l, quantity: l.quantity - 1 })}
                      >
                        <Minus />
                      </Button>
                      <Button
                        aria-label="حذف از سبد"
                        disabled={busy}
                        onClick={() => update({ ...l, quantity: 0 })}
                      >
                        <Trash2 />
                      </Button>
                    </LayoutUI.Box>
                  </LayoutUI.Box>
                </Card>
              )
            })}
            <Link className="text-link" to="/shop">
              ادامه خرید
            </Link>
          </LayoutUI.Box>
          <Card as="aside" className="paper fields basket-summary">
            <LayoutUI.Heading as="h2">خلاصهٔ خرید</LayoutUI.Heading>
            <LayoutUI.Box className="spread">
              <LayoutUI.Text>تعداد</LayoutUI.Text>
              <LayoutUI.Inline as="strong">
                {formatNumber(cart.reduce((sum, l) => sum + l.quantity, 0))}
              </LayoutUI.Inline>
            </LayoutUI.Box>
            <LayoutUI.Box className="spread">
              <LayoutUI.Text>ارسال</LayoutUI.Text>
              <LayoutUI.Inline as="strong">رایگان</LayoutUI.Inline>
            </LayoutUI.Box>
            <LayoutUI.Box className="spread stat">
              <LayoutUI.Text>جمع کل</LayoutUI.Text>
              <LayoutUI.Inline as="strong">{formatPrice(total)}</LayoutUI.Inline>
            </LayoutUI.Box>
            {!invalid && (
              <Link
                to={profile ? '/checkout' : '/auth?next=cart'}
                className="button button-dark"
              >
                {profile ? 'ادامه و انتخاب زمان تحویل' : 'ورود و ثبت سفارش'}
              </Link>
            )}
            <Confirm
              title="همهٔ محصولات از سبد حذف شوند؟"
              onAccept={clear}
              trigger={
                <Button className="text-link" type="button">
                  خالی کردن سبد
                </Button>
              }
            />
          </Card>
        </LayoutUI.Box>
      )}
    </LayoutUI.Region>
  )
}
export function MyOrders() {
  const { profile } = useStore(),
    { orders, error, loading, reload } = useCart()
  const mine = orders.filter((o) => o.user_id === profile?.id)
  return (
    <LayoutUI.Region as="section" className="shell basket">
      <LayoutUI.Heading as="h1">سفارش‌های من</LayoutUI.Heading>
      {loading ? (
        <OrdersLoading />
      ) : error ? (
        <Button onClick={reload}>تلاش دوباره</Button>
      ) : !mine.length ? (
        profile ? (
          <LayoutUI.Paragraph>هنوز سفارشی ثبت نکردی.</LayoutUI.Paragraph>
        ) : (
          <Link to="/auth" className="button button-ghost">
            ورود به حساب
          </Link>
        )
      ) : (
        mine.map((o) => (
          <Card as="article" key={o.id} className="paper">
            <LayoutUI.Inline as="strong">
              کد {o.id.slice(-8)} · {labels[o.status]} ·{' '}
              {o.payment === 'failed' ? 'پرداخت ناموفق' : 'پرداخت موفق'}
            </LayoutUI.Inline>
            <LayoutUI.Paragraph>
              {formatDate(o.created_at)} · {formatPrice(o.total)}
            </LayoutUI.Paragraph>
            <Collapsible className="order-progress">
              <CollapsibleTrigger>جزئیات تحویل و پیگیری</CollapsibleTrigger>
              <CollapsibleContent>
                <LayoutUI.Paragraph>
                  {o.recipient} · {o.address}
                </LayoutUI.Paragraph>
                {o.history.map((entry, i) => (
                  <LayoutUI.Box className="spread stat" key={i}>
                    <LayoutUI.Inline as="b">{labels[entry.status]}</LayoutUI.Inline>
                    <LayoutUI.Timestamp dateTime={entry.at}>
                      {new Date(entry.at).toLocaleString('fa-IR')}
                    </LayoutUI.Timestamp>
                  </LayoutUI.Box>
                ))}
              </CollapsibleContent>
            </Collapsible>
            {o.payment === 'failed' && (
              <Link className="text-link" to="/cart">
                بازگشت به سبد
              </Link>
            )}
            {o.items.map((i) => (
              <LayoutUI.Box key={i.id + i.color}>
                {i.name} {i.color} × {formatNumber(i.quantity)}
              </LayoutUI.Box>
            ))}
          </Card>
        ))
      )}
      <Link to="/shop" className="button button-dark">
        بازگشت به فروشگاه
      </Link>
    </LayoutUI.Region>
  )
}
