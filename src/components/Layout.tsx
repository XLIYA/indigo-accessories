import { X } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../context/useStore'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'
import { MobileNav } from './MobileNav'

export function Layout() {
  const {
    categories,
    likedProductIds,
    notice,
    dismissNotice,
    demoMode,
  } = useStore()
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0 })
      return
    }

    const target = document.getElementById(location.hash.slice(1))
    target?.scrollIntoView({ block: 'start' })
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(dismissNotice, 6000)
    return () => window.clearTimeout(timeout)
  }, [dismissNotice, notice])

  return (
    <>
      <a href="#main-content" className="skip-link">
        رفتن به محتوای اصلی
      </a>
      {demoMode && (
        <div className="demo-notice" role="status">
          حالت پیش‌نمایش فعال است؛ برای داده واقعی Supabase را متصل کنید.
        </div>
      )}
      <AppHeader
        categories={categories}
        wishlistCount={likedProductIds.length}
      />
      {notice && (
        <div className={`store-notice is-${notice.type}`} role="status">
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="بستن پیام"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      )}
      <main id="main-content">
        <Outlet />
      </main>
      <AppFooter />
      <MobileNav />
    </>
  )
}
