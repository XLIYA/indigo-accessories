import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, XCircle, MapPin } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { available } from '../cart/orders'
import { formatNumber, formatPrice } from '../../lib/format'
import {
  Button,
  Input,
  Label,
  SelectField,
  Textarea,
  Skeleton,
} from '../../components/ui/Controls'
import { slots, days, displayDay, schema, deliveryAddress, type Delivery } from './delivery'
import { thumbnail } from '../../lib/thumbnail'
const Map = lazy(() => import('./DeliveryMap'))

export function Checkout() {
  const { profile, products } = useStore(),
    {
      draft: stored,
      setDraft,
      cart,
      checkout,
      busy,
      loading,
      error,
      reload,
      orders,
    } = useCart()
  const draft = stored?.user === profile?.id ? stored : null
  const path = useLocation().pathname,
    navigate = useNavigate(),
    [params] = useSearchParams()
  const lines = cart.map((l) => ({ ...l, p: products.find((p) => p.id === l.id) }))
  const valid = lines.every((l) => l.p && l.quantity <= available(l.p, l.color))
  const signature = JSON.stringify(
    lines.map((l) => [l.id, l.color, l.quantity, l.p?.price]),
  )

  const [point, setPoint] = useState<[number, number] | null>(draft?.point ?? null)
  const [map, setMap] = useState(!!point)
  const {
    register,
    setValue,
    setFocus,
    handleSubmit,
    formState: { errors },
  } = useForm<Delivery>({
    resolver: zodResolver(schema),
    defaultValues: draft?.info ?? { time: slots[0] },
  })
  if (!profile) return <Navigate to="/auth?next=cart" replace />
  const payment = path === '/payment'
  if (path === '/payment/result') {
    const order = orders.find((o) => o.id === params.get('id') && o.user_id === profile.id)
    if (loading) return <Skeleton />
    const success = order?.payment === 'paid'
    return (
      <section className="shell basket">
        <div className="paper result-paper">
          {success ? <CheckCircle2 size={54} /> : <XCircle size={54} />}
          <h1>
            {!order ? 'سفارش پیدا نشد' : success ? 'سفارش ثبت شد' : 'پرداخت ناموفق بود'}
          </h1>
          {order && (
            <p>
              کد پیگیری {order.id.slice(-8)} · {formatPrice(order.total)}
            </p>
          )}
          {success ? (
            <p>پرداخت و ارسال در این فروشگاه نمایشی است.</p>
          ) : (
            <Link to="/cart" className="button button-dark">
              برگشت به سبد و تلاش دوباره
            </Link>
          )}
          <Link className="button button-ghost" to="/orders">
            سفارش‌های من
          </Link>
        </div>
      </section>
    )
  }
  if (!cart.length) return <Navigate to="/cart" replace />
  if (
    payment &&
    (!draft || draft.key !== signature || !schema.safeParse(draft.info).success)
  )
    return <Navigate to="/checkout" replace />
  const total = lines.reduce((n, l) => n + (l.p?.price ?? 0) * l.quantity, 0)
  async function pay(outcome: 'paid' | 'failed') {
    if (!draft || !valid || draft.key !== signature) return
    const d = draft.info
    const done = await checkout(
      {
        recipient: d.recipient,
        phone: d.phone,
        address: deliveryAddress(d, draft.point),
        delivery: d.time === slots[0] ? 'morning' : 'evening',
        payment: outcome,
      },
      draft.id,
    )
    if (done) {
      setDraft(outcome === 'paid' ? null : { ...draft, id: crypto.randomUUID() })
      navigate('/payment/result?id=' + draft.id, { replace: true })
    }
  }
  const field = (
    name: keyof Delivery,
    title: string,
    maxLength: number,
    numeric = false,
  ) => (
    <Label>
      {title}
      <Input
        {...register(name)}
        maxLength={maxLength}
        inputMode={numeric ? 'numeric' : 'text'}
        aria-invalid={!!errors[name]}
      />
      {errors[name] && <small role="alert">{errors[name]?.message}</small>}
    </Label>
  )
  return (
    <section className="shell basket checkout">
      <h1 className="sr-only">{payment ? 'پرداخت' : 'تحویل سفارش'}</h1>
      <nav className="steps">
        <Link to="/cart">۱. سبد خرید</Link>
        <Link aria-current={!payment ? 'step' : undefined} to="/checkout">
          ۲. تحویل
        </Link>
        <span aria-current={payment ? 'step' : undefined}>۳. پرداخت</span>
      </nav>
      <h1>{payment ? 'مرور و پرداخت' : 'اطلاعات تحویل'}</h1>
      <div className="basket-grid">
        {!payment ? (
          <form
            noValidate
            className="paper fields delivery-form"
            onSubmit={handleSubmit((info) => {
              setDraft({
                info,
                point,
                key: signature,
                id: crypto.randomUUID(),
                user: profile.id,
              })
              navigate('/payment')
            })}
          >
            <p className="wide">سفارش آزمایشی است. لطفاً از اطلاعات ساختگی استفاده کن.</p>
            {field('recipient', 'نام گیرنده', 100)}
            {field('phone', 'شماره همراه', 11, true)}
            <Label className="wide">
              نشانی
              <Textarea {...register('address')} maxLength={220} />
              {errors.address && <small role="alert">{errors.address.message}</small>}
            </Label>
            {field('postal', 'کد پستی', 10, true)}
            <div className="split-fields">
              {field('plaque', 'پلاک', 10)}
              {field('unit', 'واحد (اختیاری)', 10)}
            </div>
            <Button
              className="text-link wide"
              type="button"
              onClick={() => {
                setMap(!map)
                setPoint(null)
              }}
            >
              <MapPin size={17} />
              {map ? 'بستن نقشه و حذف نشان' : 'انتخاب از نقشه (اختیاری)'}
            </Button>
            {map && (
              <div className="wide">
                <Suspense fallback={<Skeleton count={1} />}>
                  <Map
                    point={point}
                    change={setPoint}
                    apply={(address) => {
                      setValue('address', address, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                      setFocus('address')
                    }}
                  />
                </Suspense>
                <small>
                  {point
                    ? point.map((n) => n.toFixed(5)).join(', ')
                    : 'برای گذاشتن نشان، روی نقشه بزن.'}
                </small>
              </div>
            )}
            <Label>
              روز تحویل
              <SelectField {...register('day')}>
                <option value="">انتخاب روز</option>
                {days().map((d) => (
                  <option key={d} value={d}>
                    {displayDay(d)}
                  </option>
                ))}
              </SelectField>
              {errors.day && <small role="alert">{errors.day.message}</small>}
            </Label>
            <Label>
              بازهٔ تحویل
              <SelectField {...register('time')}>
                {slots.map((t) => (
                  <option key={t} value={t}>
                    {t
                      .split('-')
                      .map((x) => Number(x.slice(0, 2)).toLocaleString('fa-IR'))
                      .join(' تا ')}
                  </option>
                ))}
              </SelectField>
            </Label>
            <Label className="wide">
              یادداشت (اختیاری)
              <Textarea {...register('note')} maxLength={100} />
            </Label>
            <Button className="button button-dark wide" disabled={!valid}>
              مرور سفارش
            </Button>
          </form>
        ) : (
          draft && (
            <div className="paper fields">
              <h2>{draft.info.recipient}</h2>
              <p>{deliveryAddress(draft.info, draft.point)}</p>
              <Link className="text-link" to="/checkout">
                ویرایش نشانی و زمان
              </Link>
              <h2>پرداخت نمایشی</h2>
              <p>مبلغی از حساب بانکی برداشت نمی‌شود.</p>
              <Button
                className="button button-dark"
                pending={busy}
                disabled={!valid || loading || error}
                onClick={() => pay('paid')}
              >
                پرداخت آزمایشی و ثبت سفارش
              </Button>
              <Button
                className="button button-ghost"
                disabled={!valid || busy || loading || error}
                onClick={() => pay('failed')}
              >
                آزمایش پرداخت ناموفق
              </Button>
              {error && <Button onClick={reload}>دریافت دوبارهٔ سفارش‌ها</Button>}
            </div>
          )
        )}
        <aside className="paper basket-summary">
          <h2>سفارش تو</h2>
          {lines.map(
            (l) =>
              l.p && (
                <div className="compact-line" key={l.id + l.color}>
                  <img src={thumbnail(l.p.images[0]) || l.p.images[0]} alt="" />
                  <div>
                    {l.p.name} {l.color} × {formatNumber(l.quantity)}
                    <small>{formatPrice(l.quantity * l.p.price)}</small>
                  </div>
                </div>
              ),
          )}
          <div className="spread stat">
            ارسال <b>رایگان</b>
          </div>
          <div className="spread stat">
            پرداختی <b>{formatPrice(total)}</b>
          </div>
          {!valid && <Link to="/cart">موجودی تغییر کرده، سبدت را بررسی کن.</Link>}
        </aside>
      </div>
    </section>
  )
}
