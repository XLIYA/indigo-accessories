import * as LayoutUI from './ui/layout'
import { Link } from 'react-router-dom'
import { BrandSparkle } from './ui/BrandSparkle'

export function AppFooter() {
  return (
    <LayoutUI.Region as="footer" className="site-footer">
      <LayoutUI.Box className="footer-star footer-star-one">
        <BrandSparkle color="pink" size={78} rotation={12} />
      </LayoutUI.Box>
      <LayoutUI.Box className="shell footer-grid">
        <LayoutUI.Box className="footer-brand">
          <LayoutUI.Image src="/indigo.webp" alt="Indigo Accessories" />
        </LayoutUI.Box>
        <LayoutUI.Box>
          <LayoutUI.Heading as="h2">دسترسی سریع</LayoutUI.Heading>
          <Link to="/shop">همه محصولات</Link>
          <Link to="/favorites">پسندیده‌های من</Link>
          <Link to="/compare">مقایسه</Link>
          <Link to="/finder">راهنمای خرید</Link>
          <Link to="/#reviews">نظرهای شما</Link>
        </LayoutUI.Box>
        <LayoutUI.Box>
          <LayoutUI.Heading as="h2">حساب من</LayoutUI.Heading>
          <Link to="/profile">پروفایل</Link>
          <Link to="/cart">سبد خرید</Link>
          <Link to="/orders">سفارش‌های من</Link>
        </LayoutUI.Box>
      </LayoutUI.Box>
      <LayoutUI.Box className="footer-bottom shell">
        <LayoutUI.Text>© ۱۴۰۵ Indigo Accessories</LayoutUI.Text>
        <LayoutUI.Text className="latin">MADE FOR YOUR MOOD</LayoutUI.Text>
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
