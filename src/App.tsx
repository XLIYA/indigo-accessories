import { Badge } from './components/ui/badge'
import * as LayoutUI from './components/ui/layout'
import { RouteFallback } from './components/ui/Loading'
import { Providers } from './store/Providers'
import { CartProvider } from './features/cart/CartProvider'
import { useStore } from './context/useStore'
import { HomePage } from './features/home/HomePage'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { BrandSparkle } from './components/ui/BrandSparkle'
import { StoreProvider } from './context/StoreContext'

const ShopPage = lazy(() =>
  import('./features/shop/ShopPage').then((m) => ({ default: m.ShopPage })),
)
const Discover = lazy(() =>
  import('./features/discover/Discover').then((m) => ({ default: m.Discover })),
)
const Checkout = lazy(() =>
  import('./features/checkout/Checkout').then((m) => ({ default: m.Checkout })),
)
const CartPage = lazy(() =>
  import('./features/cart/CartPage').then((m) => ({ default: m.CartPage })),
)
const MyOrders = lazy(() =>
  import('./features/cart/CartPage').then((m) => ({ default: m.MyOrders })),
)
const AdminPage = lazy(() =>
  import('./features/admin/AdminPage').then((module) => ({ default: module.AdminPage })),
)
const AuthPage = lazy(() =>
  import('./features/auth/AuthPage').then((module) => ({ default: module.AuthPage })),
)
const FavoritesPage = lazy(() =>
  import('./features/favorites/FavoritesPage').then((module) => ({
    default: module.FavoritesPage,
  })),
)
const ProductPage = lazy(() =>
  import('./features/product/ProductPage').then((module) => ({
    default: module.ProductPage,
  })),
)
const ProfilePage = lazy(() =>
  import('./features/profile/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
)

function NotFoundPage() {
  return (
    <LayoutUI.Box className="not-found shell">
      <BrandSparkle size={96} color="periwinkle" rotation={12} />
      <Badge className="eyebrow latin">404 · LOST STAR</Badge>
      <LayoutUI.Heading as="h1">این صفحه بین ستاره‌ها گم شده</LayoutUI.Heading>
      <Link to="/" className="button button-dark">
        برگشتن به خانه
      </Link>
    </LayoutUI.Box>
  )
}

function StoreRoutes() {
  const { ready, profile } = useStore()
  const { pathname } = useLocation()
  if (!ready && pathname.startsWith('/admin')) return <RouteFallback />
  return (
    <CartProvider key={profile?.id ?? 'guest'}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="compare" element={<Discover page="compare" />} />
            <Route path="finder" element={<Discover page="finder" />} />
            {['checkout', 'payment', 'payment/result'].map((route) => (
              <Route key={route} path={route} element={<Checkout />} />
            ))}
            <Route path="collections/:slug" element={<ShopPage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="product/:slug" element={<ProductPage />} />
            <Route path="auth" element={<AuthPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="admin/orders/:orderId" element={<AdminPage />} />
          <Route path="admin/*" element={<AdminPage />} />
        </Routes>
      </Suspense>
    </CartProvider>
  )
}
function App() {
  return (
    <Providers>
      <BrowserRouter useTransitions={false}>
        <StoreProvider>
          <StoreRoutes />
        </StoreProvider>
      </BrowserRouter>
    </Providers>
  )
}

export default App
