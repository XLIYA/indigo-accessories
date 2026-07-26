import { Instagram, Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../assets/brand/logo.png'
import { StarIcon } from './StarIcon'

export function AppFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-star footer-star-one">
        <StarIcon color="pink" size={78} rotation={12} />
      </div>
      <div className="shell footer-grid">
        <div className="footer-brand">
          <img src={logo} alt="Indigo Accessories" />
          {/* <p>
            اکسسوری‌هایی برای روزهایی که می‌خواهی کمی بیشتر شبیه خودت باشی.
          </p> */}
        </div>
        <div>
          <h2>دسترسی سریع</h2>
          <Link to="/shop">همه محصولات</Link>
          <Link to="/favorites">پسندیده‌های من</Link>
          <Link to="/#reviews">نظرهای شما</Link>
        </div>
        <div>
          <h2>با ما در تماس باش</h2>
          <a href="mailto:hello@indigoaccessories.ir">
            <Mail /> hello@indigoaccessories.ir
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            <Instagram /> indigo.accessories
          </a>
          <span>
            <MapPin /> تهران، ایران
          </span>
        </div>
      </div>
      <div className="footer-bottom shell">
        <span>© ۱۴۰۵ Indigo Accessories</span>
        <span className="latin">MADE FOR YOUR MOOD</span>
      </div>
    </footer>
  )
}
