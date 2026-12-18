import { Link } from 'react-router-dom'
import { StarIcon } from './StarIcon'

export function AppFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-star footer-star-one">
        <StarIcon color="pink" size={78} rotation={12} />
      </div>
      <div className="shell footer-grid">
        <div className="footer-brand">
          <img src="/indigo.webp" alt="Indigo Accessories" />
        </div>
        <div>
          <h2>دسترسی سریع</h2>
          <Link to="/shop">همه محصولات</Link>
          <Link to="/favorites">پسندیده‌های من</Link>
          <Link to="/try-on">پرو عینک</Link>
          <Link to="/compare">مقایسه</Link>
          <Link to="/finder">راهنمای خرید</Link>
          <Link to="/#reviews">نظرهای شما</Link>
        </div>
        <div>
          <h2>حساب من</h2>
          <Link to="/profile">پروفایل</Link>
          <Link to="/cart">سبد خرید</Link>
          <Link to="/orders">سفارش‌های من</Link>
        </div>
      </div>
      <div className="footer-bottom shell">
        <span>© ۱۴۰۵ Indigo Accessories</span>
        <span className="latin">MADE FOR YOUR MOOD</span>
      </div>
    </footer>
  )
}
