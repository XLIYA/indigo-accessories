import * as LayoutUI from './ui/layout'
import { Button } from './ui/Controls'
import { ShoppingBag, ChevronDown, Heart, Menu, Search, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import type { Category } from '../lib/types'

interface AppHeaderProps {
  categories: Category[]
  basket?: React.ReactNode
  cartCount?: number
  wishlistCount?: number
}

export function AppHeader({
  categories,
  basket,
  cartCount = 0,
  wishlistCount = 0,
}: AppHeaderProps) {
  const [open, setOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const categoryMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(event.target as Node)
      ) {
        setCategoriesOpen(false)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCategoriesOpen(false)
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  function closeNavigation() {
    setOpen(false)
    setCategoriesOpen(false)
  }

  return (
    <LayoutUI.Region as="header" className="site-header">
      <LayoutUI.Box className="announcement">
        <LayoutUI.Text className="latin">INDIGO MOOD</LayoutUI.Text>
        <LayoutUI.Text>اکسسوری برای حالِ خودت</LayoutUI.Text>
      </LayoutUI.Box>
      <LayoutUI.Box className="header-main shell">
        <Button
          type="button"
          className="icon-button menu-button"
          aria-label={open ? 'بستن منو' : 'باز کردن منو'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </Button>

        <Link
          to="/"
          className="brand-link"
          aria-label="صفحه اصلی ایندیگو"
          onClick={closeNavigation}
        >
          <LayoutUI.Image
            src="/indigo.webp"
            alt="Indigo Accessories"
            width="360"
            height="203"
            className="brand-logo"
          />
        </Link>

        <LayoutUI.Navigation
          className={`main-nav ${open ? 'is-open' : ''}`}
          aria-label="منوی اصلی"
        >
          <NavLink to="/" end onClick={closeNavigation}>
            خانه
          </NavLink>
          <NavLink to="/shop" onClick={closeNavigation}>
            فروشگاه
          </NavLink>
          <LayoutUI.Box className="category-menu" ref={categoryMenuRef}>
            <Button
              type="button"
              className="category-menu-trigger"
              aria-haspopup="menu"
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen((value) => !value)}
            >
              دسته‌بندی‌ها
              <ChevronDown aria-hidden="true" />
            </Button>
            {categoriesOpen && (
              <LayoutUI.Box className="category-menu-panel" role="menu">
                <Link to="/shop" role="menuitem" onClick={closeNavigation}>
                  همه محصولات
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/shop?category=${category.slug}`}
                    role="menuitem"
                    aria-label={category.name}
                    onClick={closeNavigation}
                  >
                    <LayoutUI.Text>{category.name}</LayoutUI.Text>
                  </Link>
                ))}
              </LayoutUI.Box>
            )}
          </LayoutUI.Box>
          <NavLink to="/finder" onClick={closeNavigation}>
            راهنمای خرید
          </NavLink>
          <Link to="/#story" onClick={closeNavigation}>
            درباره ما
          </Link>
        </LayoutUI.Navigation>

        <LayoutUI.Box className="header-actions">
          <Link to="/shop?focus=search" className="icon-button" aria-label="جست‌وجو">
            <Search />
          </Link>
          {basket ?? (
            <Link
              to="/cart"
              className="icon-button has-count bag-link"
              aria-label={'سبد خرید، ' + cartCount.toLocaleString('fa-IR') + ' محصول'}
            >
              <ShoppingBag />
              {cartCount > 0 && (
                <LayoutUI.Text key={cartCount} className="action-count">
                  {cartCount.toLocaleString('fa-IR')}
                </LayoutUI.Text>
              )}
            </Link>
          )}
          <Link
            className="icon-button has-count header-heart"
            to="/favorites"
            aria-label={`پسندیده‌ها، ${wishlistCount.toLocaleString('fa-IR')} محصول`}
          >
            <Heart />
            {wishlistCount > 0 && (
              <LayoutUI.Text className="action-count">
                {wishlistCount.toLocaleString('fa-IR')}
              </LayoutUI.Text>
            )}
          </Link>
          <Link to="/profile" className="icon-button profile-link" aria-label="پروفایل">
            <UserRound />
          </Link>
        </LayoutUI.Box>
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
