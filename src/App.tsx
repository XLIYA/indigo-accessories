import { Skeleton } from './components/ui/Controls'
import { Providers } from './store/Providers'
import { ShopPage } from './features/shop/ShopPage'
import { CartProvider } from './features/cart/CartProvider'
import { useStore } from './context/useStore'
import { HomePage } from './features/home/HomePage'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { StarIcon } from './components/StarIcon'
import { StoreProvider } from './context/StoreContext'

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

function RouteFallback() {
  return (
    <div className="shell loading-page">
      <Skeleton count={8} />
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="not-found shell">
      <StarIcon size={96} color="periwinkle" rotation={12} />
      <span className="eyebrow latin">404 · LOST STAR</span>
      <h1>این صفحه بین ستاره‌ها گم شده</h1>
      <Link to="/" className="button button-dark">
        برگشتن به خانه
      </Link>
    </div>
  )
}

function StoreRoutes() {
  const { ready, profile } = useStore()
  const { pathname } = useLocation()
  if (!ready && pathname !== '/') return <RouteFallback />
  return (
    <CartProvider key={profile?.id ?? 'guest'}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            {['compare', 'finder', 'try-on'].map((route) => (
              <Route key={route} path={route} element={<Discover />} />
            ))}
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
