# Deployments · استقرار ایندیگو

**[ورود به فروشگاه](https://indigo-accessories.vercel.app/) · [پاسخ کاتالوگ](https://indigo-accessories.vercel.app/api/catalog) · [تاریخچهٔ عمومی استقرارها در GitHub](https://api.github.com/repos/XLIYA/indigo-accessories/deployments?environment=Production)**

فروشگاه اصلی روی Vercel اجرا می‌شود و کاتالوگ را از Supabase می‌خواند. نسخهٔ قابل دانلود با داده‌های نمونه اجرا می‌شود و برای بررسی مدیریت محصول و سفارش به حساب مدیر نیاز ندارد.

## نسخهٔ ۱.۰.۰

| مورد | پیوند |
| --- | --- |
| کد منتشرشده | [۱.۰.۰ در کامیت `1645efc`](https://github.com/XLIYA/indigo-accessories/tree/v1.0.0) |
| استقرار فروشگاه | [گزارش وضعیت Production برای همین نسخه](https://api.github.com/repos/XLIYA/indigo-accessories/deployments/8676369793/statuses) |
| تست و ساخت بسته | [GitHub Actions](https://github.com/XLIYA/indigo-accessories/actions/runs/50401610887) |
| دریافت فایل‌ها | [Release و فایل ZIP](https://github.com/XLIYA/indigo-accessories/releases/tag/v1.0.0) |
| کانتینر | [GitHub Packages](https://github.com/XLIYA/indigo-accessories/pkgs/container/indigo-accessories) |

برای دیدن فروشگاه و پنل نمونه، دستور زیر را اجرا کنید و [داشبورد محلی](http://localhost:8080/admin/dashboard) را باز کنید.

```bash
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/xliya/indigo-accessories:1.0.0
```

## زمان بارگذاری همین نسخه

اعداد زیر میانهٔ سه بار اجرای مستقل Chromium با کش خالی و بدون محدودسازی مصنوعی شبکه یا پردازنده‌اند. برای موبایل، نمایشگر لمسی ۳۹۰ در ۸۴۴ با نسبت پیکسل ۲ شبیه‌سازی شد. سرویس‌ورکر در این اندازه‌گیری غیرفعال بود. سرعت واقعی به شبکه، دستگاه و پاسخ سرور بستگی دارد.

| صفحه | عرض به پیکسل | اولین نمایش محتوا (FCP) | نمایش بزرگ‌ترین محتوا (LCP) | جابه‌جایی چیدمان (CLS) |
| --- | ---: | ---: | ---: | ---: |
| خانه | ۳۹۰ | ۰٫۶۶ ثانیه | ۱٫۳۴ ثانیه | ۰٫۰۰۲ |
| خانه | ۱۳۶۶ | ۰٫۶۱ ثانیه | ۱٫۰۷ ثانیه | ۰٫۰۰۸ |
| فروشگاه | ۳۹۰ | ۱٫۰۸ ثانیه | ۲٫۳۴ ثانیه | ۰ |
| فروشگاه | ۱۳۶۶ | ۱٫۱۰ ثانیه | ۲٫۲۶ ثانیه | ۰ |

[داده‌های ۲۴ اجرا با کش سرد و گرم](performance-v1.json) · [بازگشت به معرفی پروژه](../README.md)
