import { z } from 'zod'
import { digits } from '../features/cart/orders'

const required = (message: string) => z.string({ error: message }).trim().min(1, message)
const slug = required('شناسهٔ نشانی را بنویس.').regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  'شناسه باید از حروف کوچک انگلیسی، عدد و خط تیره تشکیل شود.',
)
const integer = (min: number, max: number, message: string) =>
  z
    .string({ error: message })
    .trim()
    .transform(digits)
    .pipe(z.string().regex(/^\d+$/, message))
    .transform(Number)
    .pipe(z.int({ error: message }).min(min, message).max(max, message))
export const priceSchema = integer(
  1,
  999999999999,
  'قیمت را به تومان و با عدد صحیح بین ۱ تا ۹۹۹٬۹۹۹٬۹۹۹٬۹۹۹ وارد کن.',
)
export const quantitySchema = integer(
  0,
  999999,
  'موجودی باید عدد صحیح بین صفر و ۹۹۹٬۹۹۹ باشد.',
)
export const imageFile = z.file().mime(['image/jpeg', 'image/webp', 'image/png'])
export const avatarFile = imageFile.max(3145728)
export const productFile = imageFile.max(6291456)

export const profileSchema = z.object({
  displayName: required('نام نمایشی را بنویس.').max(80, 'نام نمایشی حداکثر ۸۰ حرف است.'),
})
const credentials = z.object({
  email: required('ایمیل را وارد کن.').pipe(z.email('نشانی ایمیل درست نیست.')),
  password: z.string().min(8, 'رمز عبور باید دست‌کم ۸ کاراکتر باشد.'),
})
export const loginSchema = credentials.extend({ displayName: z.string().default('') })
export const signupSchema = credentials.extend(profileSchema.shape)

export const categorySchema = z.object({
  name: required('نام دسته را بنویس.').max(80, 'نام دسته حداکثر ۸۰ حرف است.'),
  slug,
  description: z.string().trim(),
  image: z.string().default(''),
})
const variantSchema = z.object({
  name: required('نام رنگ را وارد کن.'),
  hex: z.string().regex(/^#[0-9a-f]{6}$/i, 'کد رنگ معتبر نیست.'),
  quantity: quantitySchema,
})
export const productSchema = z
  .object({
    name: required('نام محصول را بنویس.').max(160, 'نام محصول حداکثر ۱۶۰ حرف است.'),
    slug,
    price: priceSchema,
    description: required('توضیحات محصول را بنویس.'),
    usageText: required('راهنمای نگهداری محصول را بنویس.'),
    tags: z.string().transform((s) =>
      s
        .split(/[,،]/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
    selectedCategories: z.array(z.string()).min(1, 'حداقل یک دسته انتخاب کن.'),
    images: z
      .array(z.string().min(1, 'عکس محصول نامعتبر است.'))
      .min(1, 'حداقل یک عکس برای محصول اضافه کن.'),
    variants: z
      .array(variantSchema)
      .refine(
        (rows) => new Set(rows.map((v) => v.name)).size === rows.length,
        'نام رنگ‌ها باید متفاوت باشد.',
      ),
    stockQuantity: quantitySchema,
    inStock: z.literal('on').optional().transform(Boolean),
    featured: z.literal('on').optional().transform(Boolean),
  })
  .transform(({ variants, stockQuantity, ...rest }) => ({
    ...rest,
    variants,
    stockQuantity: variants.length
      ? variants.reduce((sum, v) => sum + v.quantity, 0)
      : stockQuantity,
  }))
