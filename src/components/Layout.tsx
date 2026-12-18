import * as LayoutUI from './ui/layout'
import { RouteFallback } from './ui/Loading'
import { Suspense } from 'react'
import { Button } from './ui/Controls'
import { QuickCart, CompareDock } from '../features/shop/Selection'
import { useCart } from '../features/cart/useCart'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../context/useStore'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'
import { MobileNav } from './MobileNav'

export function Layout() {
  const { categories, likedProductIds, notice, dismissNotice, demoMode, ready } = useStore()
  const { cart } = useCart()
  const location = useLocation()

  useEffect(() => {
    const current = document.querySelector('main h1')?.textContent?.trim()
    document.title = current ? current + ' | ایندیگو' : 'ایندیگو'
    if (!ready) return
    if (!location.hash) {
      window.scrollTo({ top: 0 })
      return
    }

    const target = document.getElementById(location.hash.slice(1))
    target?.scrollIntoView({ block: 'start' })
  }, [location.pathname, location.hash, ready])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(dismissNotice, 6000)
    return () => window.clearTimeout(timeout)
  }, [dismissNotice, notice])

  return (
    <>
      <LayoutUI.Anchor href="#main-content" className="skip-link">
        رفتن به محتوای اصلی
      </LayoutUI.Anchor>

      <AppHeader
        basket={<QuickCart />}
        cartCount={cart.reduce((n, l) => n + l.quantity, 0)}
        categories={categories}
        wishlistCount={likedProductIds.length}
      />
      {notice && (
        <LayoutUI.Box className={`store-notice is-${notice.type}`} role="status">
          <LayoutUI.Text>{notice.message}</LayoutUI.Text>
          <Button type="button" onClick={dismissNotice} aria-label="بستن پیام">
            <X aria-hidden="true" />
          </Button>
        </LayoutUI.Box>
      )}
      <LayoutUI.Region as="main" id="main-content" key={location.pathname}>
        {!ready && location.pathname !== '/' ? (
          <RouteFallback />
        ) : (
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        )}
      </LayoutUI.Region>
      {ready && <AppFooter />}
      {demoMode && (
        <LayoutUI.Box className="demo-notice">
          نسخه نمایشی · سفارش‌های آزمایشی فقط در این تب ذخیره می‌شوند
        </LayoutUI.Box>
      )}
      {(['/shop', '/favorites', '/finder'].includes(location.pathname) ||
        location.pathname.startsWith('/collections/')) && <CompareDock />}
      <MobileNav />
    </>
  )
}
