import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { formatPrice, formatNumber, formatDate } from '../../lib/format'
import { available, digits, labels, type Shipping } from './orders'
import { useCart } from './useCart'

export function CartPage() {
  const { cart, update, checkout, busy, loading } = useCart()
  const { products, profile, notify } = useStore()
  const [id] = useState(() => crypto.randomUUID())
  const navigate = useNavigate()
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
                      <button
                        aria-label="افزایش"
                        disabled={busy || l.quantity >= cap}
                        onClick={() => update({ ...l, quantity: l.quantity + 1 })}
                      >
                        <Plus />
                      </button>
                      {formatNumber(l.quantity)}
                      <button
                        aria-label="کاهش"
                        disabled={busy || l.quantity === 1}
                        onClick={() => update({ ...l, quantity: l.quantity - 1 })}
                      >
                        <Minus />
                      </button>
                      <button
                        aria-label="حذف از سبد"
                        disabled={busy}
                        onClick={() => update({ ...l, quantity: 0 })}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
            <Link className="text-link" to="/shop">
              ادامه خرید
            </Link>
          </div>
          <form
            className="paper fields"
            onSubmit={async (e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const info = {
                recipient: String(f.get('recipient')).trim(),
                address: String(f.get('address')).trim(),
                phone: digits(String(f.get('phone')).trim()),
                delivery: f.get('delivery'),
                payment: f.get('payment'),
              } as Shipping
              if (
                !/^09[0-9]{9}$/.test(info.phone) ||
                info.recipient.length < 2 ||
                info.address.length < 10
              )
                return notify('نام، شماره همراه ۱۱ رقمی و نشانی کامل را وارد کن.')
              if (await checkout(info, id)) navigate('/orders', { replace: true })
            }}
          >
            <h2>جمع سبد</h2>
            <strong>{formatPrice(total)}</strong>
            <p>پرداخت و ارسال نمایشی است. اطلاعات واقعی وارد نکن.</p>
            {profile ? (
              <>
                <label>
                  نام گیرنده
                  <input name="recipient" required maxLength={100} minLength={2} />
                </label>
                <label>
                  شماره همراه
                  <input type="tel" dir="ltr" name="phone" required maxLength={11} />
                </label>
                <label>
                  نشانی
                  <textarea name="address" minLength={10} maxLength={500} required />
                </label>
                <label>
                  زمان تحویل
                  <select name="delivery">
                    <option value="morning">صبح، ۹ تا ۱۳</option>
                    <option value="evening">عصر، ۱۵ تا ۱۹</option>
                  </select>
                </label>
                <label>
                  نتیجه پرداخت آزمایشی
                  <select name="payment">
                    <option value="paid">موفق</option>
                    <option value="failed">ناموفق</option>
                  </select>
                </label>
                <button
                  className="button button-dark"
                  disabled={busy || loading || invalid}
                >
                  {busy ? 'در حال ثبت…' : 'پرداخت نمایشی و ثبت سفارش'}
                </button>
              </>
            ) : (
              <Link to="/auth?next=cart" className="button button-dark">
                ورود و ثبت سفارش
              </Link>
            )}
          </form>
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
        <button onClick={reload}>تلاش دوباره</button>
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
