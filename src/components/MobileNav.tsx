import { Heart, Home, Search, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function MobileNav() {
  return (
    <nav className="mobile-bottom-nav" aria-label="میان‌بر موبایل">
      <NavLink to="/">
        <Home />
        <span>خانه</span>
      </NavLink>
      <NavLink to="/shop">
        <Search />
        <span>جست‌وجو</span>
      </NavLink>
      <NavLink to="/favorites">
        <Heart />
        <span>پسندیده‌ها</span>
      </NavLink>
      <NavLink to="/profile">
        <UserRound />
        <span>پروفایل</span>
      </NavLink>
    </nav>
  )
}
