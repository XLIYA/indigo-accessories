import { it, expect } from 'vitest'
import { schema, slots, days, deliveryAddress } from './delivery'
const data = {
  recipient: 'گیرنده نمونه',
  phone: '۰۹۱۲۳۴۵۶۷۸۹',
  address: 'تهران، یک نشانی آزمایشی',
  postal: '۱۲۳۴۵۶۷۸۹۰',
  plaque: '۲',
  unit: '',
  day: days()[0],
  time: slots[1],
  note: '',
}
it('uses the Tehran calendar across a year boundary', () => {
  const dates = days(new Date('2026-12-31T21:00:00Z'))
  expect(dates).toHaveLength(14)
  expect(dates[0]).toBe('2027-01-08')
})
it('normalizes digits and records the exact interval and optional pin', () => {
  const parsed = schema.parse(data)
  expect(parsed.phone).toBe('09123456789')
  expect(parsed.postal).toBe('1234567890')
  expect(deliveryAddress(parsed, [35, 51])).toContain('35.00000, 51.00000')
  expect(deliveryAddress(parsed, null)).toContain(slots[1])
})
it('rejects invalid addresses, dates, phone and time choices', () => {
  for (const patch of [
    { phone: '09' },
    { day: '2020-01-01' },
    { postal: '123' },
    { address: 'تهران' },
    { time: '23:00' },
    { plaque: '' },
  ])
    expect(schema.safeParse({ ...data, ...patch }).success).toBe(false)
})
