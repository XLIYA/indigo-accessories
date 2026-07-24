# Indigo Accessories

فروشگاه نمایشی فارسی و mobile-first برای Indigo Accessories. پروژه شامل کاتالوگ، جست‌وجوی دقیق، صفحه محصول، علاقه‌مندی، پروفایل، نظر محصول و خدمات، پنل مدیریت، Supabase و تنظیمات Vercel است. پرداخت و ثبت سفارش در این نسخه وجود ندارد.

## اجرای محلی

پیش‌نیازها:

- Node.js 22 یا جدیدتر
- npm 10 یا جدیدتر
- Docker Desktop فقط برای اجرای Supabase به‌صورت محلی

```bash
npm install
npm run dev
```

اگر متغیرهای Supabase تنظیم نشده باشند، برنامه با داده نمایشی اجرا می‌شود. حساب production مدیر داخل Supabase Auth نگهداری می‌شود و رمز آن عمداً در کد frontend، README یا Git قرار ندارد.

## تست و build

```bash
npm run test:run
npm run lint
npm run build
```

## مسیرها و PWA

- `/shop`: فروشگاه با فیلتر دسته، موجودی و مرتب‌سازی سفارشی
- `/favorites`: صفحه مستقل پسندیده‌ها
- `/profile`: اطلاعات حساب و میان‌بر پسندیده‌ها
- `/admin`: پنل محافظت‌شده مدیر و راهنمای نصب اپ

نسخه production یک PWA کامل با manifest، Service Worker، آیکن‌های
Android/maskable و Apple Touch Icon است. در Android گزینه نصب مستقیم نمایش
داده می‌شود و در iPhone/iPad راهنمای Safari برای
`Share → Add to Home Screen` داخل پنل مدیریت قرار دارد. داده‌های Supabase عمداً
در Service Worker cache نمی‌شوند تا اطلاعات قدیمی فروشگاه نمایش داده نشود؛ اگر
اتصال هنگام کار با پنل قطع شود، عملیات ویرایشی تا بازگشت اینترنت غیرفعال خواهد
شد.

## راه‌اندازی Supabase

Supabase CLI به‌عنوان dev dependency نصب شده است.

```bash
npx supabase start
npx supabase db reset
```

دستور دوم migration موجود در `supabase/migrations` و سپس `supabase/seed.sql` را اجرا می‌کند. برای اتصال به یک پروژه ابری:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

سپس فایل `.env.local` را از روی `.env.example` بسازید:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

کلید `service_role` یا secret key نباید در کلاینت، Git یا متغیرهای frontend Vercel قرار بگیرد.

### ساخت اولین مدیر

ابتدا با فرم سایت ثبت‌نام کنید. سپس در SQL Editor پروژه Supabase نقش همان کاربر را تغییر دهید:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id
  from auth.users
  where email = 'YOUR_ADMIN_EMAIL'
);
```

Role از `profiles` خوانده می‌شود و RLS تمام عملیات کاتالوگ و Storage را دوباره در دیتابیس بررسی می‌کند.

### Storage

Migration دو bucket عمومی می‌سازد:

- `products`: خواندن عمومی، نوشتن فقط برای admin
- `avatars`: خواندن عمومی، نوشتن کاربر فقط در پوشه شناسه خودش

فرمت‌های مجاز JPEG، PNG و WebP هستند. محدودیت محصول ۶ مگابایت و آواتار ۳ مگابایت است.

## استقرار روی Vercel

1. مخزن را در Vercel Import کنید.
2. Framework را Vite و Build Command را `npm run build` قرار دهید.
3. Output Directory باید `dist` باشد.
4. دو متغیر `VITE_SUPABASE_URL` و `VITE_SUPABASE_PUBLISHABLE_KEY` را برای Production و Preview وارد کنید.
5. Deploy را اجرا کنید.

فایل `vercel.json` تمام مسیرهای SPA مانند `/product/:slug` و `/admin` را به `index.html` rewrite می‌کند.

### چک‌لیست تحویل

- متغیرهای عمومی Supabase در Vercel برای Production و Preview تنظیم شده باشند.
- ورود مدیر، مسیر `/admin` و نقش `admin` در جدول `profiles` کنترل شود.
- دامنه نهایی روی HTTPS باز شود؛ نصب PWA خارج از localhost به HTTPS نیاز دارد.
- بعد از هر انتشار، صفحه خانه، فروشگاه، پسندیده‌ها، پروفایل و پنل مدیریت روی
  حداقل یک Android و یک iPhone بررسی شوند.
- رمز مدیر فقط از مسیر امن به کارفرما تحویل داده شود و در Git یا اسناد پروژه
  ثبت نشود.

## ساختار مهم

```text
src/
  components/       پوسته، هدر، فوتر، ناوبری و ستاره
  context/          state و اتصال demo/Supabase
  features/         خانه، فروشگاه، محصول، auth، پروفایل، نظر و admin
  lib/              types، جست‌وجو، فرمت و repository Supabase
supabase/
  migrations/       schema، RLS، triggerها، RPC و Storage policies
  seed.sql           محصولات و دسته‌های اولیه
public/products/    تصاویر ثابت ارسالی
```

## نکات امنیتی

- تمام جدول‌های schema عمومی RLS فعال دارند.
- نقش admin از metadata قابل‌ویرایش کاربر خوانده نمی‌شود.
- نوشتن محصول، دسته و تصاویر در دیتابیس و Storage admin-only است.
- likes و reviewها مالک‌محور هستند.
- publishable key برای مرورگر طراحی شده است؛ امنیت اصلی توسط RLS برقرار می‌شود.
