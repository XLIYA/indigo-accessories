import { z } from 'zod'
import { digits } from '../cart/orders'
export const slots = ['11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-19:00'] as const
export function days(now = new Date()) {
  const start = new Date(
    now.toLocaleDateString('sv-SE', { timeZone: 'Asia/Tehran' }) + 'T12:00:00Z',
  )
  return Array.from({ length: 14 }, (_, i) =>
    new Date(+start + (i + 7) * 86400000).toISOString().slice(0, 10),
  )
}
export function displayDay(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('fa-IR', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tehran',
  })
}
export const schema = z.object({
  recipient: z
    .string()
    .trim()
    .min(2, 'نام گیرنده را کامل بنویس.')
    .max(100, 'حداکثر ۱۰۰ نویسه وارد کن.'),
  phone: z
    .string()
    .trim()
    .transform(digits)
    .pipe(z.string().regex(/^09\d{9}$/, 'شمارهٔ همراه ۱۱ رقمی وارد کن.')),
  postal: z
    .string()
    .trim()
    .transform(digits)
    .pipe(z.string().regex(/^\d{10}$/, 'کد پستی باید ۱۰ رقم باشد.')),
  address: z
    .string()
    .trim()
    .min(10, 'نشانی را کامل بنویس.')
    .max(220, 'حداکثر ۲۲۰ نویسه وارد کن.'),
  plaque: z
    .string()
    .trim()
    .min(1, 'شمارهٔ پلاک را وارد کن.')
    .max(10, 'حداکثر ۱۰ نویسه وارد کن.'),
  unit: z.string().trim().max(10, 'حداکثر ۱۰ نویسه وارد کن.'),
  day: z.string().refine((day) => days().includes(day), 'تاریخ تحویل را انتخاب کن.'),
  time: z.enum(slots, 'ساعت تحویل را انتخاب کن.'),
  note: z.string().trim().max(100, 'حداکثر ۱۰۰ نویسه وارد کن.'),
})
export type Delivery = z.infer<typeof schema>
export function deliveryAddress(d: Delivery, point: [number, number] | null) {
  return [
    d.address,
    'پلاک ' + d.plaque,
    d.unit && 'واحد ' + d.unit,
    'کد پستی ' + d.postal,
    displayDay(d.day) + ' · ' + d.time,
    point?.map((n) => n.toFixed(5)).join(', '),
    d.note,
  ]
    .filter(Boolean)
    .join('، ')
}
