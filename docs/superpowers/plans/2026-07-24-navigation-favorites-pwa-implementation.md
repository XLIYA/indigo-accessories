# Navigation, Favorites, and PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** کامل‌کردن ناوبری، پسندیده‌ها، کنترل‌های انتخاب و PWA ایندیگو برای تحویل production به کارفرما، بدون تغییر هویت موفق صفحهٔ خانه.

**Architecture:** دادهٔ فروشگاه همچنان از `StoreContext` و Supabase می‌آید. کامپوننت‌های مستقل برای dropdown ناوبری، listbox فروشگاه، صفحهٔ پسندیده‌ها و نصب PWA ایجاد می‌شوند تا هر رفتار جداگانه تست شود. PWA با `vite-plugin-pwa` و Workbox فقط app shell محلی را precache می‌کند و درخواست‌های Supabase را network-only باقی می‌گذارد.

**Tech Stack:** React 19، TypeScript 6، React Router 7، Supabase JS 2.58، Vite 8، vite-plugin-pwa، Workbox، Vitest، Testing Library و CSS سفارشی RTL.

## Global Constraints

- صفحهٔ خانه و هویت رنگی موجود حفظ می‌شود.
- رابط پایه فارسی و RTL است؛ عبارت‌های نمایشی انگلیسی با فونت موجود باقی می‌مانند.
- مقصد قلب `/favorites` و مقصد کاربر `/profile` است.
- دسته‌بندی‌ها فقط از `StoreContext.categories` و در production از Supabase می‌آیند.
- هیچ token، credential یا پاسخ خصوصی Supabase وارد cache service worker نمی‌شود.
- تمام هدف‌های لمسی حداقل ۴۴ پیکسل و تمام کنترل‌ها دارای focus-visible هستند.
- طراحی در عرض ۳۶۰ تا ۴۳۰ پیکسل اولویت دارد.
- هیچ تغییر production بدون تست شکست‌خوردهٔ قبلی انجام نمی‌شود.

---

### Task 1: ناوبری داده‌محور و هدر ظریف

**Files:**
- Modify: `src/components/AppHeader.tsx`
- Modify: `src/components/Layout.tsx`
- Modify: `src/components/MobileNav.tsx`
- Modify: `src/components/AppFooter.tsx`
- Modify: `src/components/AppHeader.test.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `Category[]`, `wishlistCount: number`.
- Produces: `AppHeader({ categories, wishlistCount })` با menu دسته‌بندی سفارشی و مقصدهای یکتا.

- [ ] **Step 1: تست شکست‌خوردهٔ مقصدها و دسته‌بندی داده‌محور را بنویس**

```tsx
render(
  <MemoryRouter>
    <AppHeader categories={[category]} wishlistCount={2} />
  </MemoryRouter>,
)
expect(screen.getByRole('link', { name: 'پسندیده‌ها' })).toHaveAttribute('href', '/favorites')
expect(screen.getByRole('link', { name: 'پروفایل' })).toHaveAttribute('href', '/profile')
await user.click(screen.getByRole('button', { name: 'دسته‌بندی‌ها' }))
expect(screen.getByRole('link', { name: category.name })).toHaveAttribute(
  'href',
  `/shop?category=${category.slug}`,
)
```

- [ ] **Step 2: تست را اجرا و شکست مورد انتظار را تأیید کن**

Run: `npm run test:run -- src/components/AppHeader.test.tsx`

Expected: FAIL چون `categories` هنوز prop نیست و پسندیده‌ها به `/profile` می‌روند.

- [ ] **Step 3: API هدر و dropdown را پیاده کن**

```tsx
interface AppHeaderProps {
  categories: Category[]
  wishlistCount?: number
}

<button type="button" aria-haspopup="menu" aria-expanded={categoriesOpen}>
  دسته‌بندی‌ها <ChevronDown />
</button>
<div role="menu">
  {categories.map((category) => (
    <Link role="menuitem" to={`/shop?category=${category.slug}`}>
      {category.name}
    </Link>
  ))}
</div>
```

هدر باید dropdown را با Escape، کلیک بیرون و انتخاب گزینه ببندد. در منوی موبایل همان داده‌ها به‌شکل accordion نمایش داده شوند.

- [ ] **Step 4: مقصدهای تکراری را اصلاح و داده را از Layout پاس بده**

```tsx
const { categories, likedProductIds } = useStore()
<AppHeader categories={categories} wishlistCount={likedProductIds.length} />
```

در `MobileNav` و `AppFooter` لینک قلب به `/favorites` تغییر کند.

- [ ] **Step 5: CSS ظریف و mobile-first را اعمال کن**

```css
.header-main { min-height: 62px; }
.brand-logo { width: clamp(124px, 36vw, 172px); }
.category-menu-trigger { min-height: 44px; }
.category-menu-panel { position: absolute; min-width: 220px; }
```

در breakpoint دسکتاپ لوگو حداکثر ۱۸۰ پیکسل باشد و safe-area در هدر موبایل لحاظ شود.

- [ ] **Step 6: تست هدف را سبز کن**

Run: `npm run test:run -- src/components/AppHeader.test.tsx`

Expected: PASS.

### Task 2: listbox سفارشی فیلترهای فروشگاه

**Files:**
- Create: `src/components/CustomSelect.tsx`
- Create: `src/components/CustomSelect.test.tsx`
- Modify: `src/features/shop/ShopPage.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Produces:

```ts
interface SelectOption {
  value: string
  label: string
}

interface CustomSelectProps {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}
```

- [ ] **Step 1: تست شکست‌خوردهٔ بازشدن و انتخاب را بنویس**

```tsx
render(
  <CustomSelect
    label="مرتب‌سازی"
    value="featured"
    options={[
      { value: 'featured', label: 'پیشنهاد ایندیگو' },
      { value: 'newest', label: 'تازه‌ترین' },
    ]}
    onChange={onChange}
  />,
)
await user.click(screen.getByRole('combobox', { name: 'مرتب‌سازی' }))
await user.click(screen.getByRole('option', { name: 'تازه‌ترین' }))
expect(onChange).toHaveBeenCalledWith('newest')
```

- [ ] **Step 2: شکست import کامپوننت را تأیید کن**

Run: `npm run test:run -- src/components/CustomSelect.test.tsx`

Expected: FAIL با `Cannot find module './CustomSelect'`.

- [ ] **Step 3: listbox کنترل‌شده را پیاده کن**

کامپوننت باید `role="combobox"`، `role="listbox"`، `role="option"`، `aria-expanded` و `aria-selected` داشته باشد؛ ArrowUp/ArrowDown گزینهٔ فعال را جابه‌جا کنند و Enter انتخاب کند.

- [ ] **Step 4: selectهای native فروشگاه را جایگزین کن**

```tsx
<CustomSelect
  label="موجودی"
  value={availability}
  options={availabilityOptions}
  onChange={(value) => updateParam('stock', value)}
/>
```

برای مرتب‌سازی نیز همان الگو استفاده شود و query string فعلی حفظ شود.

- [ ] **Step 5: تست component و Shop را اجرا کن**

Run: `npm run test:run -- src/components/CustomSelect.test.tsx src/App.test.tsx`

Expected: PASS.

### Task 3: صفحهٔ مستقل پسندیده‌ها و پروفایل بدون تکرار

**Files:**
- Create: `src/features/favorites/FavoritesPage.tsx`
- Create: `src/features/favorites/FavoritesPage.test.tsx`
- Modify: `src/features/profile/ProfilePage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `products`, `likedProductIds`, `toggleLike`, `profile`.
- Produces: route مستقل `/favorites` و کارت خلاصهٔ پسندیده‌ها در `/profile`.

- [ ] **Step 1: تست شکست‌خوردهٔ صفحهٔ پسندیده‌ها را بنویس**

```tsx
render(
  <MemoryRouter>
    <StoreContext.Provider value={storeWithOneLike}>
      <FavoritesPage />
    </StoreContext.Provider>
  </MemoryRouter>,
)
expect(screen.getByRole('heading', { name: 'پسندیده‌های تو' })).toBeVisible()
expect(screen.getByText(storeWithOneLike.products[0].name)).toBeVisible()
```

- [ ] **Step 2: شکست route/component را تأیید کن**

Run: `npm run test:run -- src/features/favorites/FavoritesPage.test.tsx`

Expected: FAIL چون فایل هنوز وجود ندارد.

- [ ] **Step 3: FavoritesPage و حالت خالی را پیاده کن**

```tsx
const likedProducts = products.filter((product) =>
  likedProductIds.includes(product.id),
)
```

grid از `ProductCard` استفاده کند؛ حالت خالی CTA به `/shop` داشته باشد و برای مهمان نیز پسندیده‌های localStorage را نشان دهد.

- [ ] **Step 4: route lazy و خلاصهٔ پروفایل را اضافه کن**

```tsx
const FavoritesPage = lazy(() =>
  import('./features/favorites/FavoritesPage').then((module) => ({
    default: module.FavoritesPage,
  })),
)
<Route path="favorites" element={<FavoritesPage />} />
```

grid فعلی پسندیده‌ها از پروفایل حذف و با کارت شامل count و لینک `/favorites` جایگزین شود.

- [ ] **Step 5: تست پسندیده‌ها و App را سبز کن**

Run: `npm run test:run -- src/features/favorites src/App.test.tsx`

Expected: PASS.

### Task 4: PWA قابل نصب و تجربهٔ مدیر

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `vite.config.ts`
- Modify: `index.html`
- Modify: `src/main.tsx`
- Create: `src/features/pwa/pwa-platform.ts`
- Create: `src/features/pwa/pwa-platform.test.ts`
- Create: `src/features/pwa/InstallAppCard.tsx`
- Create: `src/features/pwa/InstallAppCard.test.tsx`
- Create: `src/features/pwa/OnlineStatus.tsx`
- Modify: `src/features/admin/AdminPage.tsx`
- Modify: `src/index.css`
- Generate: `public/pwa-192x192.png`
- Generate: `public/pwa-512x512.png`
- Generate: `public/maskable-icon-512x512.png`
- Generate: `public/apple-touch-icon.png`

**Interfaces:**
- Produces:

```ts
export type InstallPlatform = 'ios' | 'android' | 'other'
export function detectInstallPlatform(userAgent: string): InstallPlatform
export function isStandalone(): boolean
```

- [ ] **Step 1: نسخه‌های دقیق PWA dependencies را نصب کن**

Run: `npm install --save-dev vite-plugin-pwa@1.3.0 @vite-pwa/assets-generator@1.0.2`

Expected: packageها با نسخهٔ دقیق در lockfile ثبت شوند.

- [ ] **Step 2: تست شکست‌خوردهٔ تشخیص پلتفرم را بنویس**

```ts
expect(detectInstallPlatform(iphoneUserAgent)).toBe('ios')
expect(detectInstallPlatform(androidUserAgent)).toBe('android')
```

Run: `npm run test:run -- src/features/pwa/pwa-platform.test.ts`

Expected: FAIL چون module هنوز وجود ندارد.

- [ ] **Step 3: helper پلتفرم و تست کارت نصب را بساز**

```tsx
render(<InstallAppCard platform="ios" standalone={false} />)
expect(screen.getByText(/Add to Home Screen/)).toBeVisible()
```

برای Android، رویداد ذخیره‌شدهٔ `beforeinstallprompt` باید با کلیک دکمه `prompt()` شود. در standalone کارت render نشود.

- [ ] **Step 4: VitePWA را با cache امن پیکربندی کن**

```ts
VitePWA({
  registerType: 'autoUpdate',
  pwaAssets: {
    config: true,
    image: 'public/favicon.svg',
    overrideManifestIcons: true,
  },
  manifest: {
    name: 'Indigo Accessories',
    short_name: 'Indigo',
    lang: 'fa',
    dir: 'rtl',
    start_url: '/',
    display: 'standalone',
    theme_color: '#f8f5ef',
    background_color: '#f8f5ef',
    shortcuts: [{ name: 'پنل مدیریت', url: '/admin' }],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,png,jpg,webp,svg,woff2}'],
    cleanupOutdatedCaches: true,
    navigateFallback: '/index.html',
  },
})
```

هیچ `runtimeCaching` برای دامنهٔ Supabase تعریف نشود؛ بنابراین API/Auth/Storage وارد cache نمی‌شوند.

- [ ] **Step 5: metadata iOS و ثبت service worker را اضافه کن**

```html
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
```

```ts
import { registerSW } from 'virtual:pwa-register'
registerSW({ immediate: true })
```

- [ ] **Step 6: کارت نصب و وضعیت آنلاین را داخل admin قرار بده**

در offline یک banner با `role="status"` نمایش داده و تمام دکمه‌های create/edit/delete/upload با `disabled` یا fieldset غیرفعال شوند. خواندن دادهٔ موجود همچنان ممکن باشد.

- [ ] **Step 7: تست‌های PWA را سبز و build را بررسی کن**

Run: `npm run test:run -- src/features/pwa`

Expected: PASS.

Run: `npm run build`

Expected: `dist/manifest.webmanifest` و service worker تولید شوند و build بدون خطا پایان یابد.

### Task 5: یکپارچگی Supabase و خطاهای قابل اقدام

**Files:**
- Modify: `src/context/store-context.ts`
- Modify: `src/context/StoreContext.tsx`
- Create: `src/context/StoreContext.test.tsx`
- Modify: `src/components/Layout.tsx`
- Modify: `src/index.css`

**Interfaces:**
- Produces: `notice: StoreNotice | null` و `dismissNotice(): void`.

```ts
interface StoreNotice {
  type: 'success' | 'error'
  message: string
}
```

- [ ] **Step 1: تست rollback پسندیده در خطای Supabase را بنویس**

با mock سطح repository، `syncLike` خطا برگرداند؛ تست باید انتظار داشته باشد ID محصول به وضعیت قبلی برگردد و پیام «پسندیده ذخیره نشد» ظاهر شود.

- [ ] **Step 2: شکست تست را تأیید کن**

Run: `npm run test:run -- src/context/StoreContext.test.tsx`

Expected: FAIL چون عملیات فعلی fire-and-forget و بدون rollback است.

- [ ] **Step 3: mutation پسندیده را rollback-safe کن**

```ts
async function persistLike(productId: string, willLike: boolean, previous: string[]) {
  try {
    await syncLike(profile.id, productId, willLike)
  } catch {
    setLikedProductIds(previous)
    setNotice({ type: 'error', message: 'پسندیده ذخیره نشد؛ دوباره تلاش کن.' })
  }
}
```

- [ ] **Step 4: اعلان سراسری فارسی را در Layout نمایش بده**

اعلان `role="status"`، دکمهٔ بستن و timeout کنترل‌شده داشته باشد و روی نوار پایین موبایل overlap نکند.

- [ ] **Step 5: تست context و کل suite را اجرا کن**

Run: `npm run test:run -- src/context`

Expected: PASS.

Run: `npm run test:run`

Expected: همهٔ تست‌ها PASS.

### Task 6: ممیزی تحویل و استقرار

**Files:**
- Modify: `README.md`
- Verify: `dist/`
- Verify: Supabase project `razlfuourvhxxicusxhm`

**Interfaces:**
- Produces: build production، راهنمای تحویل و گزارش نهایی قابل ارائه.

- [ ] **Step 1: README را با نصب PWA و مسیرهای نهایی به‌روزرسانی کن**

راهنما شامل `/favorites`، نصب Android، نصب iOS، رفتار offline، متغیرهای Vercel و تست قبل از انتشار باشد. هیچ رمز عبور در repository نوشته نشود.

- [ ] **Step 2: بررسی‌های خودکار کامل را اجرا کن**

Run: `npm run test:run`

Expected: exit 0.

Run: `npm run lint`

Expected: exit 0.

Run: `npm run build`

Expected: exit 0.

- [ ] **Step 3: artifactهای PWA را بررسی کن**

Run: `Get-ChildItem dist -Recurse | Where-Object { $_.Name -match 'manifest|sw|workbox|192|512|apple' }`

Expected: manifest، service worker و iconهای مورد نیاز موجود باشند.

- [ ] **Step 4: Supabase را با query و advisor بررسی کن**

تعداد categories/products/images، ورود admin، خواندن catalog و RLS پسندیده‌ها بررسی شوند. security advisor نباید خطای RLS یا exposed view داشته باشد.

- [ ] **Step 5: مرورگر واقعی را در viewportهای هدف بررسی کن**

در ۳۶۰، ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴ و ۱۴۴۰ پیکسل: منو، dropdown، listbox، `/favorites`، `/profile`، `/admin`، نصب، safe-area، overflow و console بررسی شوند.

- [ ] **Step 6: نسخهٔ production را روی Vercel مستقر کن**

متغیرهای `VITE_SUPABASE_URL` و `VITE_SUPABASE_PUBLISHABLE_KEY` برای Production تنظیم و build منتشر شود. پس از deploy، URL production با همان چک‌لیست smoke test شود.
