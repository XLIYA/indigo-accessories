import { describe, it, expect } from 'vitest'
import {
  productSchema,
  categorySchema,
  signupSchema,
  loginSchema,
  avatarFile,
  productFile,
} from './validation'
const item = {
  name: 'گوشواره',
  slug: 'tops-2',
  description: 'توضیح',
  usageText: 'نگهداری',
  price: '۳۵٠۰۰۰',
  tags: 'طلایی، دایره',
  images: ['/image.webp'],
  selectedCategories: ['earrings'],
  stockQuantity: '0',
  variants: [{ name: ' طلایی ', hex: '#fedcba', quantity: '۱۲' }],
  inStock: 'on',
}
describe('Store forms', () => {
  it('normalizes Persian and Arabic numbers, derives stock from colors and reads shadcn checkboxes', () => {
    expect(productSchema.parse(item)).toMatchObject({
      price: 350000,
      tags: ['طلایی', 'دایره'],
      stockQuantity: 12,
      inStock: true,
      featured: false,
      variants: [{ name: 'طلایی', quantity: 12 }],
    })
  })
  it.each([
    { price: '۰' },
    { price: '-۱' },
    { images: [] },
    { selectedCategories: [] },
    { description: ' ' },
    { variants: [...item.variants, { ...item.variants[0], name: 'طلایی' }] },
    { variants: [{ ...item.variants[0], quantity: '' }] },
  ])('rejects invalid products %j', (change) => {
    const result = productSchema.safeParse({ ...item, ...change })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toMatch(/[آ-ی]/)
  })
  it('checks category slugs and names', () => {
    expect(
      categorySchema.safeParse({ name: ' ', slug: 'a', description: '' }).success,
    ).toBe(false)
    expect(
      categorySchema.safeParse({ name: 'تست', slug: 'a--b', description: '' }).success,
    ).toBe(false)
  })
  it('allows login without a display name but requires one for signup', () => {
    const form = { email: 'test@example.com', password: '  test  ' }
    expect(loginSchema.parse(form).password).toBe(form.password)
    expect(signupSchema.safeParse({ ...form, displayName: '  ' }).success).toBe(false)
    expect(loginSchema.safeParse({ ...form, email: 'test@' }).success).toBe(false)
  })
  it('rejects unsupported images and enforces the different upload limits', () => {
    const image = new File([new Uint8Array(3145729)], 'photo.webp', { type: 'image/webp' })
    expect(avatarFile.safeParse(image).success).toBe(false)
    expect(productFile.safeParse(image).success).toBe(true)
    expect(
      productFile.safeParse(new File([], 'file.txt', { type: 'text/plain' })).success,
    ).toBe(false)
  })
})
