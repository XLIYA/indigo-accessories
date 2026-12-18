import { FieldGroup } from '../../components/ui/field'
import { Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
import { PersianDatePicker } from '../../components/PersianDatePicker'
import { RouteFallback } from '../../components/ui/Loading'
import { Skeleton } from '../../components/ui/skeleton'
import { useAddressLookup } from './useAddressLookup'
import { CustomSelect } from '../../components/CustomSelect'
import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, XCircle, MapPin } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { available } from '../cart/orders'
import { formatNumber, formatPrice } from '../../lib/format'
import { Button, Input, Label, Textarea } from '../../components/ui/Controls'
import { slots, days, schema, deliveryAddress, type Delivery } from './delivery'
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
  const deliveryDays = days()
  const [map, setMap] = useState(!!point)
  const {
    register,
    control,
    setValue,
    getValues,

    handleSubmit,
    formState: { errors },
  } = useForm<Delivery>({
    resolver: zodResolver(schema),
    defaultValues: draft?.info ?? { time: slots[0], day: '' },
  })
  const address = useAddressLookup((value) =>
    setValue('address', value, { shouldDirty: true, shouldValidate: true }),
  )
  if (!profile) return <Navigate to="/auth?next=cart" replace />
  const payment = path === '/payment'
  if (path === '/payment/result') {
    const order = orders.find((o) => o.id === params.get('id') && o.user_id === profile.id)
    if (loading) return <RouteFallback />
    const success = order?.payment === 'paid'
    return (
      <LayoutUI.Region as="section" className="shell basket">
        <Card className="paper result-paper">
          {success ? <CheckCircle2 size={54} /> : <XCircle size={54} />}
          <LayoutUI.Heading as="h1">
            {!order ? 'سفارش پیدا نشد' : success ? 'سفارش ثبت شد' : 'پرداخت ناموفق بود'}
          </LayoutUI.Heading>
          {order && (
            <LayoutUI.Paragraph>
              کد پیگیری {order.id.slice(-8)} · {formatPrice(order.total)}
            </LayoutUI.Paragraph>
          )}
          {success ? (
            <LayoutUI.Paragraph>
              پرداخت و ارسال در این فروشگاه نمایشی است.
            </LayoutUI.Paragraph>
          ) : (
            <Link to="/cart" className="button button-dark">
              برگشت به سبد و تلاش دوباره
            </Link>
          )}
          <Link className="button button-ghost" to="/orders">
            سفارش‌های من
          </Link>
        </Card>
      </LayoutUI.Region>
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
      {errors[name] && (
        <LayoutUI.Inline as="small" role="alert">
          {errors[name]?.message}
        </LayoutUI.Inline>
      )}
    </Label>
  )
  return (
    <LayoutUI.Region as="section" className="shell basket checkout">
      <LayoutUI.Navigation className="steps">
        <Link to="/cart">۱. سبد خرید</Link>
        <Link aria-current={!payment ? 'step' : undefined} to="/checkout">
          ۲. تحویل
        </Link>
        <LayoutUI.Text aria-current={payment ? 'step' : undefined}>۳. پرداخت</LayoutUI.Text>
      </LayoutUI.Navigation>
      <LayoutUI.Heading as="h1">
        {payment ? 'مرور و پرداخت' : 'اطلاعات تحویل'}
      </LayoutUI.Heading>
      <LayoutUI.Box className="basket-grid">
        {!payment ? (
          <LayoutUI.Form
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
            <LayoutUI.Paragraph className="wide">
              سفارش آزمایشی است. لطفاً از اطلاعات ساختگی استفاده کن.
            </LayoutUI.Paragraph>
            {field('recipient', 'نام گیرنده', 100)}
            {field('phone', 'شماره همراه', 11, true)}
            <Label className="wide">
              نشانی
              <Textarea
                {...register('address', { onChange: address.cancel })}
                maxLength={220}
              />
              {errors.address && (
                <LayoutUI.Inline as="small" role="alert">
                  {errors.address.message}
                </LayoutUI.Inline>
              )}
            </Label>
            {field('postal', 'کد پستی', 10, true)}
            <FieldGroup className="split-fields">
              {field('plaque', 'پلاک', 10)}
              {field('unit', 'واحد (اختیاری)', 10)}
            </FieldGroup>
            <Button
              className="text-link wide"
              type="button"
              onClick={() => {
                setMap(!map)
                address.cancel()
                setPoint(null)
              }}
            >
              <MapPin size={17} />
              {map ? 'بستن نقشه و حذف نشان' : 'انتخاب از نقشه (اختیاری)'}
            </Button>
            {map && (
              <LayoutUI.Box className="wide">
                <LayoutUI.Inline as="small">
                  با انتخاب نقطه، مختصات به Photon فرستاده می‌شود و نشانی در فرم قرار
                  می‌گیرد.
                </LayoutUI.Inline>
                <Suspense fallback={<Skeleton className="delivery-map" />}>
                  <Map
                    point={point}
                    change={(next) => {
                      setPoint(next)
                      void address.lookup(next)
                    }}
                  />
                </Suspense>
                <LayoutUI.Inline as="small" role="status">
                  {address.status === 'loading'
                    ? 'در حال دریافت نشانی…'
                    : address.status === 'ready'
                      ? getValues('address') + ' • نشانی را بررسی و در صورت نیاز ویرایش کن.'
                      : address.status === 'error'
                        ? 'نشانی دریافت نشد. دوباره تلاش کن یا نشانی را دستی بنویس.'
                        : point
                          ? 'نشان انتخاب شد.'
                          : 'روی محل تحویل بزن.'}
                </LayoutUI.Inline>
                {address.status === 'error' && point && (
                  <Button
                    type="button"
                    className="text-link"
                    onClick={() => void address.lookup(point)}
                  >
                    دریافت دوبارهٔ نشانی
                  </Button>
                )}
              </LayoutUI.Box>
            )}
            <Controller
              control={control}
              name="day"
              render={({ field, fieldState }) => (
                <PersianDatePicker
                  {...field}
                  required
                  value={field.value ?? ''}
                  label="روز تحویل"
                  min={deliveryDays[0]}
                  max={deliveryDays.at(-1)}
                  error={fieldState.error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="time"
              render={({ field, fieldState }) => (
                <CustomSelect
                  {...field}
                  label="بازهٔ تحویل"
                  error={fieldState.error?.message}
                  options={slots.map((t) => ({
                    value: t,
                    label: t
                      .split('-')
                      .map((x) => Number(x.slice(0, 2)).toLocaleString('fa-IR'))
                      .join(' تا '),
                  }))}
                />
              )}
            />
            <Label className="wide">
              یادداشت (اختیاری)
              <Textarea {...register('note')} maxLength={100} />
            </Label>
            <Button
              className="button button-dark wide"
              disabled={!valid || address.status === 'loading'}
            >
              مرور سفارش
            </Button>
          </LayoutUI.Form>
        ) : (
          draft && (
            <Card className="paper fields">
              <LayoutUI.Heading as="h2">{draft.info.recipient}</LayoutUI.Heading>
              <LayoutUI.Paragraph>
                {deliveryAddress(draft.info, draft.point)}
              </LayoutUI.Paragraph>
              <Link className="text-link" to="/checkout">
                ویرایش نشانی و زمان
              </Link>
              <LayoutUI.Heading as="h2">پرداخت نمایشی</LayoutUI.Heading>
              <LayoutUI.Paragraph>مبلغی از حساب بانکی برداشت نمی‌شود.</LayoutUI.Paragraph>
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
            </Card>
          )
        )}
        <Card as="aside" className="paper basket-summary">
          <LayoutUI.Heading as="h2">سفارش تو</LayoutUI.Heading>
          {lines.map(
            (l) =>
              l.p && (
                <LayoutUI.Box className="compact-line" key={l.id + l.color}>
                  <LayoutUI.Image src={thumbnail(l.p.images[0]) || l.p.images[0]} alt="" />
                  <LayoutUI.Box>
                    {l.p.name} {l.color} × {formatNumber(l.quantity)}
                    <LayoutUI.Inline as="small">
                      {formatPrice(l.quantity * l.p.price)}
                    </LayoutUI.Inline>
                  </LayoutUI.Box>
                </LayoutUI.Box>
              ),
          )}
          <LayoutUI.Box className="spread stat">
            ارسال <LayoutUI.Inline as="b">رایگان</LayoutUI.Inline>
          </LayoutUI.Box>
          <LayoutUI.Box className="spread stat">
            پرداختی <LayoutUI.Inline as="b">{formatPrice(total)}</LayoutUI.Inline>
          </LayoutUI.Box>
          {!valid && <Link to="/cart">موجودی تغییر کرده، سبدت را بررسی کن.</Link>}
        </Card>
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
