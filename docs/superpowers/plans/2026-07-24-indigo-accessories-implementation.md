# Indigo Accessories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ساخت فروشگاه نمایشی فارسی، mobile-first و آماده Vercel با Supabase، پروفایل، علاقه‌مندی، نظر و پنل ادمین.

**Architecture:** رابط React به featureهای مستقل تقسیم می‌شود و تمام دسترسی داده از یک `StoreRepository` عبور می‌کند. در حالت production پیاده‌سازی Supabase و بدون env پیاده‌سازی demo استفاده می‌شود تا UI همیشه قابل بررسی باشد.

**Tech Stack:** React 19، TypeScript 6، Vite 8، React Router، Supabase JS، Framer Motion، Vitest، Testing Library، CSS سفارشی و Supabase Postgres/Auth/Storage.

## Global Constraints

- UI پایه فارسی، RTL و بدون language switcher است.
- `#151611`, `#d4e86a`, `#e85aa7`, `#7f9fff`, `#f8f5ef` عیناً استفاده می‌شوند.
- `Lalezar` برای نمایش فارسی و `Luckiest Guy` برای عبارت‌های انگلیسی است.
- طراحی ابتدا برای عرض 360 تا 430 پیکسل ساخته می‌شود.
- checkout، پرداخت، سفارش و ارسال خارج از محدوده هستند.
- تمام تصاویر و لوگوی ارسالی استفاده می‌شوند.

---

### Task 1: ابزارها، تست و دارایی‌ها

**Files:**
- Modify: `package.json`
- Create: `src/test/setup.ts`
- Create: `src/assets/brand/star.svg`
- Create: `src/assets/brand/logo.png`
- Create: `src/assets/products/*.jpg`

**Interfaces:**
- Produces: scriptهای `test`, `test:run` و dependencies موردنیاز.

- [ ] **Step 1: تست smoke شکست‌خورده را بنویس**

```tsx
render(<App />)
expect(screen.getByRole('banner')).toBeInTheDocument()
```

- [ ] **Step 2: شکست را تأیید کن**

Run: `npm run test:run`
Expected: FAIL چون ساختار فروشگاه هنوز وجود ندارد.

- [ ] **Step 3: dependencyها و setup تست را اضافه کن**

```json
"dependencies": {
  "@supabase/supabase-js": "^2",
  "framer-motion": "^12",
  "lucide-react": "^0.468",
  "react-router-dom": "^7"
}
```

- [ ] **Step 4: تصاویر ارسالی را با نام‌های پایدار به assets کپی کن**

Run: `Copy-Item -LiteralPath <source> -Destination <target>`
Expected: لوگو و یازده تصویر محصول در `src/assets` موجود باشند.

- [ ] **Step 5: تست را دوباره اجرا کن**

Run: `npm run test:run`
Expected: هنوز فقط smoke test تا Task 4 قرمز می‌ماند؛ setup بدون خطا بارگذاری شود.

### Task 2: مدل دامنه و repository

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/format.ts`
- Create: `src/lib/search.ts`
- Create: `src/lib/greeting.ts`
- Create: `src/lib/demo-data.ts`
- Create: `src/lib/store-repository.ts`
- Create: `src/lib/demo-repository.ts`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/supabase-repository.ts`
- Test: `src/lib/*.test.ts`

**Interfaces:**
- Produces: `Product`, `Category`, `Review`, `Profile`, `DashboardMetrics`.
- Produces: `StoreRepository` با query و mutationهای کاتالوگ، likes، reviews و admin.

- [ ] **Step 1: تست‌های utility را بنویس**

```ts
expect(formatPrice(1450000)).toBe('۱٬۴۵۰٬۰۰۰ تومان')
expect(searchProducts(products, 'گردنبند')).toHaveLength(1)
expect(getGreeting(8, 'نیلا')).toBe('صبح بخیر نیلا')
```

- [ ] **Step 2: قرمز بودن تست‌ها را ببین**

Run: `npm run test:run -- src/lib`
Expected: FAIL با module not found.

- [ ] **Step 3: typeها و utilityها را پیاده کن**

```ts
export function searchProducts(items: Product[], query: string): Product[] {
  const needle = normalize(query)
  return items.filter((item) =>
    [item.name, ...item.tags, ...item.categories.map((category) => category.name)]
      .some((value) => normalize(value).includes(needle)),
  )
}
```

- [ ] **Step 4: repository قراردادمحور و دو adapter را بساز**

```ts
export interface StoreRepository {
  listProducts(filters?: ProductFilters): Promise<Product[]>
  getProduct(slug: string): Promise<Product | null>
  toggleLike(productId: string): Promise<boolean>
  createReview(input: ReviewInput): Promise<Review>
  saveProduct(input: ProductInput): Promise<Product>
}
```

- [ ] **Step 5: تست‌ها را سبز کن**

Run: `npm run test:run -- src/lib`
Expected: PASS.

### Task 3: سیستم طراحی و پوسته برنامه

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `src/components/StarIcon.tsx`
- Create: `src/components/AppHeader.tsx`
- Create: `src/components/MobileNav.tsx`
- Create: `src/components/AppFooter.tsx`
- Create: `src/components/Layout.tsx`
- Test: `src/components/AppHeader.test.tsx`

**Interfaces:**
- Produces: `Layout`, `StarIcon`, navigation responsive و CSS tokens.

- [ ] **Step 1: تست semantics و navigation را بنویس**

```tsx
render(<AppHeader />)
expect(screen.getByRole('banner')).toBeVisible()
expect(screen.getByRole('navigation', { name: 'منوی اصلی' })).toBeVisible()
```

- [ ] **Step 2: شکست را تأیید کن**

Run: `npm run test:run -- src/components/AppHeader.test.tsx`
Expected: FAIL.

- [ ] **Step 3: tokens دقیق و reset RTL را بنویس**

```css
:root {
  --color-ink: #151611;
  --color-lime: #d4e86a;
  --color-pink: #e85aa7;
  --color-periwinkle: #7f9fff;
  --color-cream: #f8f5ef;
}
```

- [ ] **Step 4: پوسته responsive و دسترس‌پذیر را پیاده کن**

حداقل target لمسی 44px، focus-visible و reduced motion اعمال شود.

- [ ] **Step 5: تست را سبز کن**

Run: `npm run test:run -- src/components/AppHeader.test.tsx`
Expected: PASS.

### Task 4: خانه، فروشگاه و محصول

**Files:**
- Create: `src/features/home/HomePage.tsx`
- Create: `src/features/shop/ShopPage.tsx`
- Create: `src/features/shop/ProductCard.tsx`
- Create: `src/features/product/ProductPage.tsx`
- Create: `src/features/product/ProductGallery.tsx`
- Create: `src/features/reviews/ReviewList.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/shop/ProductCard.test.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `StoreRepository`, `Product`, `Review`.
- Produces: مسیرهای `/`, `/shop`, `/product/:slug`.

- [ ] **Step 1: تست کارت و routeها را بنویس**

```tsx
render(<ProductCard product={product} />)
expect(screen.getByRole('link', { name: /دستبند فیروزه/ })).toHaveAttribute(
  'href',
  '/product/turquoise-cuff',
)
```

- [ ] **Step 2: شکست را تأیید کن**

Run: `npm run test:run -- src/features/shop src/App.test.tsx`
Expected: FAIL.

- [ ] **Step 3: صفحات، Hero، grid، فیلتر و گالری را پیاده کن**

Home شامل Hero، دسته‌ها، تازه‌ها، داستان و نظرات برگزیده باشد. Shop جست‌وجوی دقیق و chipهای دسته را ارائه کند.

- [ ] **Step 4: مسیرها را lazy-load کن**

```tsx
const ShopPage = lazy(() => import('./features/shop/ShopPage'))
```

- [ ] **Step 5: تست‌ها را سبز کن**

Run: `npm run test:run -- src/features/shop src/App.test.tsx`
Expected: PASS.

### Task 5: Auth، پروفایل، علاقه‌مندی و نظر

**Files:**
- Create: `src/features/auth/AuthProvider.tsx`
- Create: `src/features/auth/AuthPage.tsx`
- Create: `src/features/auth/ProtectedRoute.tsx`
- Create: `src/features/profile/ProfilePage.tsx`
- Create: `src/features/reviews/ReviewForm.tsx`
- Create: `src/features/wishlist/WishlistButton.tsx`
- Test: `src/features/auth/ProtectedRoute.test.tsx`
- Test: `src/features/reviews/ReviewForm.test.tsx`

**Interfaces:**
- Produces: `useAuth()`, `ProtectedRoute`, `/auth`, `/profile`.

- [ ] **Step 1: تست مسیر محافظت‌شده و validation نظر را بنویس**

```tsx
expect(screen.getByText('برای ادامه وارد حساب شوید')).toBeVisible()
expect(validateReview({ rating: 0, comment: '' })).toEqual({
  rating: 'امتیاز را انتخاب کنید',
  comment: 'متن نظر را بنویسید',
})
```

- [ ] **Step 2: شکست را تأیید کن**

Run: `npm run test:run -- src/features/auth src/features/reviews`
Expected: FAIL.

- [ ] **Step 3: AuthProvider و UI ورود/ثبت‌نام را پیاده کن**

Supabase session منبع حقیقت است؛ demo mode یک کاربر محلی نمایشی فراهم می‌کند.

- [ ] **Step 4: پروفایل، لایک، آواتار و نظرات را پیاده کن**

لایک optimistic و در خطا rollback شود. نظر محصول و خدمات نوع جدا داشته باشند.

- [ ] **Step 5: تست‌ها را سبز کن**

Run: `npm run test:run -- src/features/auth src/features/reviews`
Expected: PASS.

### Task 6: پنل مدیریت

**Files:**
- Create: `src/features/admin/AdminRoute.tsx`
- Create: `src/features/admin/AdminPage.tsx`
- Create: `src/features/admin/ProductEditor.tsx`
- Create: `src/features/admin/CategoryManager.tsx`
- Create: `src/features/admin/DashboardCards.tsx`
- Test: `src/features/admin/AdminRoute.test.tsx`
- Test: `src/features/admin/ProductEditor.test.tsx`

**Interfaces:**
- Produces: `/admin`، CRUD محصول/دسته و analytics.

- [ ] **Step 1: تست نقش و فرم مشخصات را بنویس**

```tsx
expect(canAccessAdmin({ role: 'user' })).toBe(false)
expect(addSpec([], { key: 'جنس', value: 'استیل' })).toHaveLength(1)
```

- [ ] **Step 2: شکست را تأیید کن**

Run: `npm run test:run -- src/features/admin`
Expected: FAIL.

- [ ] **Step 3: dashboard و CRUD responsive را پیاده کن**

در موبایل رکوردها کارت و در دسکتاپ جدول باشند؛ delete تأیید صریح داشته باشد.

- [ ] **Step 4: آپلود چندتصویری و موجودی را متصل کن**

آپلود به bucket محصولات انجام و URL عمومی در `product_images` ذخیره شود.

- [ ] **Step 5: تست‌ها را سبز کن**

Run: `npm run test:run -- src/features/admin`
Expected: PASS.

### Task 7: Supabase schema، امنیت و seed

**Files:**
- Create: `supabase/migrations/202607240001_initial_schema.sql`
- Create: `supabase/seed.sql`
- Create: `.env.example`

**Interfaces:**
- Produces: جداول، trigger پروفایل، RLS، RPC بازدید و bucket policies.

- [ ] **Step 1: migration را با constraintها بنویس**

```sql
create type public.app_role as enum ('user', 'admin');
create type public.review_type as enum ('product', 'service');
```

- [ ] **Step 2: سیاست‌های RLS را اضافه کن**

کاتالوگ خواندنی عمومی، نوشتن ادمین، likes/reviews مالک‌محور و پروفایل self-update باشد.

- [ ] **Step 3: Storage policyها را اضافه کن**

bucket محصول عمومی و نوشتن آن admin-only؛ avatar write با پوشه شناسه کاربر.

- [ ] **Step 4: seed را با محصولات واقعی تصاویر ارسالی بساز**

نام، قیمت، شرح، کاربرد، specs، tags و موجودی نمونه کامل باشند.

- [ ] **Step 5: SQL را با Supabase lint یا اجرای migration بررسی کن**

Run: `supabase db lint`
Expected: بدون error.

### Task 8: Vercel، مستندات و تأیید نهایی

**Files:**
- Create: `vercel.json`
- Modify: `README.md`
- Modify: `index.html`

**Interfaces:**
- Produces: SPA rewrite، metadata و راهنمای deployment.

- [ ] **Step 1: Vercel rewrite و metadata را اضافه کن**

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

- [ ] **Step 2: README عملیاتی را بنویس**

راه‌اندازی Supabase، envها، migration، seed، ساخت ادمین و deployment را پوشش دهد.

- [ ] **Step 3: تمام تست‌ها را اجرا کن**

Run: `npm run test:run`
Expected: همه تست‌ها PASS.

- [ ] **Step 4: lint و build را اجرا کن**

Run: `npm run lint`
Expected: 0 error.

Run: `npm run build`
Expected: exit code 0.

- [ ] **Step 5: UI را در viewportهای هدف بازبینی کن**

360، 390، 430، 768، 1024 و 1440 پیکسل؛ overflow، focus، تصاویر و navigation بررسی شوند.

