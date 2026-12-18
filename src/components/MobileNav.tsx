import * as LayoutUI from './ui/layout'
import { Heart, Home, Search, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function MobileNav() {
  return (
    <LayoutUI.Navigation className="mobile-bottom-nav" aria-label="میان‌بر موبایل">
      <NavLink to="/">
        <Home />
        <LayoutUI.Text>خانه</LayoutUI.Text>
      </NavLink>
      <NavLink to="/shop">
        <Search />
        <LayoutUI.Text>جست‌وجو</LayoutUI.Text>
      </NavLink>
      <NavLink to="/favorites">
        <Heart />
        <LayoutUI.Text>پسندیده‌ها</LayoutUI.Text>
      </NavLink>
      <NavLink to="/profile">
        <UserRound />
        <LayoutUI.Text>پروفایل</LayoutUI.Text>
      </NavLink>
    </LayoutUI.Navigation>
  )
}
