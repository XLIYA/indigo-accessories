# Indigo Accessories · ایندیگو

[![Storefront](https://github.com/XLIYA/indigo-accessories/actions/workflows/storefront.yml/badge.svg?branch=main)](https://github.com/XLIYA/indigo-accessories/actions/workflows/storefront.yml)
[![Latest release](https://img.shields.io/github/v/release/XLIYA/indigo-accessories?color=e85aa7)](https://github.com/XLIYA/indigo-accessories/releases/latest)
[![Live on Vercel](https://img.shields.io/badge/Vercel-Live-151611?logo=vercel)](https://indigo-accessories.vercel.app/)

**[مشاهدهٔ فروشگاه](https://indigo-accessories.vercel.app/shop) · [راهنمای خرید](https://indigo-accessories.vercel.app/finder) · [گزارش استقرار و سرعت](docs/deployments.md) · [بستهٔ Docker](https://github.com/XLIYA/indigo-accessories/pkgs/container/indigo-accessories) · [نسخه‌ها](https://github.com/XLIYA/indigo-accessories/releases)**

![صفحهٔ اصلی فروشگاه ایندیگو در دسکتاپ](docs/screenshots/home.jpg)

A Persian, right-to-left accessories store and admin dashboard built with React, TypeScript, Vite and Supabase. Run the demo locally to explore the admin tools without an account.

ایندیگو یک فروشگاه نمونه برای اکسسوری زنانه است. در کاتالوگ نمونه، ۴۰ محصول در ۸ دسته قرار دارد. از [گردنبندها](https://indigo-accessories.vercel.app/collections/necklaces) شروع کنید، چند مدل را کنار هم بگذارید و با تغییر بازهٔ قیمت نتیجه را ببینید.

**پرداخت و ارسال نمایشی‌اند.** برای آزمایش تحویل، نشانی و شمارهٔ ساختگی وارد کنید. انتخاب نقطه روی نقشه اختیاری است و مختصات انتخابی برای پیدا کردن نشانی به Photon فرستاده می‌شود.

## تجربهٔ خرید در موبایل

| راهنمای خرید | جزئیات محصول | تقویم سفارش‌های مدیر |
| --- | --- | --- |
| ![انتخاب دسته و تنظیم دو سر بازهٔ قیمت](docs/screenshots/finder.jpg) | ![گالری گردنبند](docs/screenshots/product.jpg) | ![فیلتر تاریخ شمسی](docs/screenshots/orders.jpg) |

- جست‌وجو با مکث کوتاه پس از تایپ انجام می‌شود. فیلترهای فروشگاه در نشانی صفحه می‌مانند تا بتوان نتیجه را به اشتراک گذاشت.
- می‌توانید سه مدل را مقایسه کنید، رنگ دلخواه را انتخاب کنید و موجودی همان رنگ را ببینید.
- سبد خرید بین تب‌ها هماهنگ می‌شود. هر ردیف پس از ۲۴ ساعت منقضی می‌شود.
- پس از انتخاب روز و ساعت تحویل، خلاصهٔ سفارش پیش از پرداخت قابل بررسی است. وضعیت سفارش‌ها در حساب کاربر نمایش داده می‌شود.

## اجرای نسخهٔ نمایشی

با Node.js 24 و npm، در پوشهٔ پروژه اجرا کنید.

```bash
npm ci
npm run dev
```

بدون متغیرهای Supabase، [فروشگاه محلی](http://localhost:5173/shop) و [پنل نمونه](http://localhost:5173/admin/dashboard) با داده‌های آزمایشی در دسترس‌اند. برای بررسی سفارش، موجودی و ویرایش محصولات نیازی به رمز مدیر سایت اصلی ندارید.

![داشبورد مدیریت با سفارش‌های نمونه](docs/screenshots/dashboard.jpg)

## معماری و آزمون

| بخش | پیاده‌سازی |
| --- | --- |
| رابط فارسی | [کامپوننت‌های shadcn/ui و Radix](src/components/ui)، تقویم شمسی React DayPicker و پوستهٔ اختصاصی ایندیگو |
| وضعیت و داده‌ها | [Redux Toolkit و TanStack Query](src/store)، [سبد خرید](src/features/cart)، Supabase Auth و PostgreSQL |
| فرم‌ها | [Zod](src/lib/validation.ts)، [React Hook Form و اعتبارسنجی تحویل](src/features/checkout)، Leaflet و OpenStreetMap |
| بارگذاری | [پیش‌رندر صفحهٔ اصلی](src/prerender.tsx)، بارگذاری جداگانهٔ مسیرها، نقشه و تقویم، [اسکلتون‌های هر صفحه](src/components/ui/Loading.tsx) |
| سرور | [کاتالوگ عمومی](api)، [مهاجرت‌ها و سیاست‌های دسترسی](supabase/migrations)، Vercel و PWA |

```bash
npm run lint
npm run test:run
node --test scripts/check-catalog.mjs
npm run build
npm run preview
```

## دریافت و انتشار

[گردش کار GitHub Actions](.github/workflows/storefront.yml) کد، تست‌ها، کاتالوگ و اجرای مسیرهای مستقیم داخل Docker را بررسی می‌کند. با ارسال تگ نسخهٔ مطابق `package.json`، همان خروجی نمایشی با برچسب نسخه و `latest` در [GitHub Packages](https://github.com/XLIYA/indigo-accessories/pkgs/container/indigo-accessories) منتشر می‌شود. برای اجرای مستقیم نسخهٔ منتشرشده از دستور زیر استفاده کنید.

```bash
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/xliya/indigo-accessories:1.0.0
```

برای اجرای محلی Docker، پس از `npm run build` در حالت نمایشی از دستورهای زیر استفاده کنید.

```bash
docker build -t indigo-demo .
docker run --rm -p 127.0.0.1:8080:8080 indigo-demo
```

[راهنمای اتصال Supabase، ساخت مدیر و تنظیم Vercel](docs/setup.md) · [تاریخچهٔ تغییرات](CHANGELOG.md) · [منابع تصاویر](docs/catalog-sources.md) · [مجوز کامپوننت‌های shadcn/ui](src/components/ui/LICENSE.md)
