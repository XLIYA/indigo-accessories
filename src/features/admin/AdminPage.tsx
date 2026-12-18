import { FieldSet } from '../../components/ui/field'
import * as LayoutUI from '../../components/ui/layout'
import { AdminLoading } from '../../components/ui/Loading'
import { Button } from '../../components/ui/Controls'
import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Boxes,
  ChartNoAxesCombined,
  ReceiptText,
  Package,
  LogOut,
  ArrowUpLeft,
  PanelRight,
  Tags,
  Menu,
  X,
  MessageCircle,
} from 'lucide-react'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { OfflineAdminNotice } from '../pwa/OnlineStatus'
import { useOnlineStatus } from '../pwa/useOnlineStatus'
import { CategoryManager } from './CategoryManager'
import { canAccessAdmin } from './admin-utils'
import './panel.css'
import { Dashboard } from './Dashboard'
import { Orders } from './Orders'
import { Catalog } from './Catalog'
import { Reviews } from './Reviews'
const tabs = [
  ['dashboard', 'داشبورد فروش', ChartNoAxesCombined],
  ['orders', 'سفارش‌ها', ReceiptText],
  ['products', 'محصولات', Package],
  ['inventory', 'قیمت و موجودی', Boxes],
  ['categories', 'دسته‌بندی‌ها', Tags],
  ['reviews', 'نظرها', MessageCircle],
] as const
export function AdminPage() {
  const { profile, signOut, demoMode, notice, dismissNotice } = useStore(),
    { loading, error, reload } = useCart()
  const online = useOnlineStatus(),
    navigate = useNavigate(),
    path = useLocation().pathname
  const [small, setSmall] = useState(false),
    [open, setOpen] = useState(false)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])
  const tab = tabs.find(([id]) => path.split('/')[2] === id)
  if (!profile || !canAccessAdmin(profile))
    return (
      <LayoutUI.Region as="main" className="not-found shell">
        <LayoutUI.Heading as="h1">دسترسی به این بخش محدود است</LayoutUI.Heading>
        <Link className="button button-dark" to={profile ? '/' : '/auth?next=admin'}>
          {profile ? 'بازگشت به خانه' : 'ورود مدیر'}
        </Link>
      </LayoutUI.Region>
    )
  if (!tab) return <Navigate replace to="/admin/dashboard" />
  return (
    <LayoutUI.Box
      className={'panel ' + (small ? 'mini ' : '') + (open ? 'expanded' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      {open && (
        <Button className="shade" aria-label="بستن" onClick={() => setOpen(false)} />
      )}
      <LayoutUI.Region as="aside">
        <Link to="/">
          <LayoutUI.Image src="/indigo.webp" alt="ایندیگو" />
        </Link>
        <Button className="close-side" onClick={() => setOpen(false)} aria-label="بستن منو">
          <X />
        </Button>
        <LayoutUI.Inline as="small">فضای مدیریت</LayoutUI.Inline>
        {tabs.map(([id, label, Icon]) => (
          <NavLink
            key={id}
            onClick={() => setOpen(false)}
            title={label}
            to={'/admin/' + id}
          >
            <Icon />
            <LayoutUI.Text>{label}</LayoutUI.Text>
          </NavLink>
        ))}
        <Link title="فروشگاه" to="/">
          <ArrowUpLeft />
          <LayoutUI.Text>مشاهده فروشگاه</LayoutUI.Text>
        </Link>
        <LayoutUI.Region as="footer">
          <LayoutUI.Inline as="strong">{profile.displayName}</LayoutUI.Inline>
          <Button
            title="خروج"
            onClick={async () => {
              if (await signOut()) navigate('/auth?next=admin')
            }}
          >
            <LogOut />
            <LayoutUI.Text>خروج از حساب</LayoutUI.Text>
          </Button>
        </LayoutUI.Region>
      </LayoutUI.Region>
      <LayoutUI.Region as="main">
        <LayoutUI.Region as="header">
          <Button
            aria-label="تغییر اندازه منو"
            className="collapse"
            onClick={() => setSmall(!small)}
          >
            <PanelRight />
          </Button>
          <Button aria-label="منوی مدیریت" className="drawer" onClick={() => setOpen(true)}>
            <Menu />
          </Button>
          <LayoutUI.Heading as="h1">{tab[1]}</LayoutUI.Heading>
          <Link to="/">
            فروشگاه <ArrowUpLeft />
          </Link>
        </LayoutUI.Region>
        {demoMode && (
          <LayoutUI.Inline as="small">پیش‌نمایش · سفارش‌های نمونه</LayoutUI.Inline>
        )}
        {notice && (
          <Button className="panel-notice" onClick={dismissNotice}>
            {notice.message} <X />
          </Button>
        )}
        {!online && <OfflineAdminNotice />}
        <FieldSet disabled={!online} key={tab[0]}>
          {loading && (tab[0] === 'orders' || tab[0] === 'dashboard') ? (
            <AdminLoading tab={tab[0]} />
          ) : error && (tab[0] === 'orders' || tab[0] === 'dashboard') ? (
            <Button onClick={reload}>دریافت سفارش‌ها ناموفق بود. تلاش دوباره</Button>
          ) : tab[0] === 'dashboard' ? (
            <Dashboard />
          ) : tab[0] === 'orders' ? (
            <Orders />
          ) : tab[0] === 'categories' ? (
            <CategoryManager />
          ) : tab[0] === 'reviews' ? (
            <Reviews />
          ) : (
            <Catalog key={tab[0]} inventory={tab[0] === 'inventory'} />
          )}
        </FieldSet>
      </LayoutUI.Region>
    </LayoutUI.Box>
  )
}
