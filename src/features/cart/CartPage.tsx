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
    <section className="shell basket">
      <h1>سبد خرید</h1>
      {!cart.length ? (
        <div className="empty-state">
          <ShoppingBag size={56} />
          <h2>سبدت خالیه</h2>
          <Link className="button button-dark" to="/shop">
            انتخاب محصول
          </Link>
        </div>
      ) : (
        <div className="basket-grid">
          <div>
            {cart.map((l) => {
              const p = products.find((p) => p.id === l.id),
                cap = p ? available(p, l.color) : 0

              return (
                <article className="basket-item" key={l.id + l.color}>
                  {p && <img src={p.images[0]} alt="" />}
                  <div>
                    <h3>
                      {p ? (
                        <Link to={'/product/' + p.slug}>{p.name}</Link>
                      ) : (
                        'محصول حذف شده'
                      )}
                    </h3>
                    {l.color} {p && formatPrice(p.price * l.quantity)}
                    {l.quantity > cap && <p role="alert">موجودی کافی نیست</p>}
                    <div className="counter">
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
                    </div>
                  </div>
                </article>
              )
            })}
            <Link className="text-link" to="/shop">
              ادامه خرید
            </Link>
          </div>
          <aside className="paper fields basket-summary">
            <h2>خلاصهٔ خرید</h2>
            <div className="spread">
              <span>تعداد</span>
              <strong>{formatNumber(cart.reduce((sum, l) => sum + l.quantity, 0))}</strong>
            </div>
            <div className="spread">
              <span>ارسال</span>
              <strong>رایگان</strong>
            </div>
            <div className="spread stat">
              <span>جمع کل</span>
              <strong>{formatPrice(total)}</strong>
            </div>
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
          </aside>
        </div>
      )}
    </section>
  )
}
export function MyOrders() {
  const { profile } = useStore(),
    { orders, error, loading, reload } = useCart()
  const mine = orders.filter((o) => o.user_id === profile?.id)
  return (
    <section className="shell basket">
      <h1>سفارش‌های من</h1>
      {loading ? (
        'در حال دریافت…'
      ) : error ? (
        <Button onClick={reload}>تلاش دوباره</Button>
      ) : !mine.length ? (
        profile ? (
          <p>هنوز سفارشی ثبت نکردی.</p>
        ) : (
          <Link to="/auth" className="button button-ghost">
            ورود به حساب
          </Link>
        )
      ) : (
        mine.map((o) => (
          <article key={o.id} className="paper">
            <strong>
              کد {o.id.slice(-8)} · {labels[o.status]} ·{' '}
              {o.payment === 'failed' ? 'پرداخت ناموفق' : 'پرداخت موفق'}
            </strong>
            <p>
              {formatDate(o.created_at)} · {formatPrice(o.total)}
            </p>
            <details className="order-progress">
              <summary>جزئیات تحویل و پیگیری</summary>
              <p>
                {o.recipient} · {o.address}
              </p>
              {o.history.map((entry, i) => (
                <div className="spread stat" key={i}>
                  <b>{labels[entry.status]}</b>
                  <time dateTime={entry.at}>
                    {new Date(entry.at).toLocaleString('fa-IR')}
                  </time>
                </div>
              ))}
            </details>
            {o.payment === 'failed' && (
              <Link className="text-link" to="/cart">
                بازگشت به سبد
              </Link>
            )}
            {o.items.map((i) => (
              <div key={i.id + i.color}>
                {i.name} {i.color} × {formatNumber(i.quantity)}
              </div>
            ))}
          </article>
        ))
      )}
      <Link to="/shop" className="button button-dark">
        بازگشت به فروشگاه
      </Link>
    </section>
  )
}
