import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { StarIcon } from './components/StarIcon'
import { StoreProvider } from './context/StoreContext'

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
const HomePage = lazy(() =>
  import('./features/home/HomePage').then((module) => ({ default: module.HomePage })),
)
const ProductPage = lazy(() =>
  import('./features/product/ProductPage').then((module) => ({ default: module.ProductPage })),
)
const ProfilePage = lazy(() =>
  import('./features/profile/ProfilePage').then((module) => ({ default: module.ProfilePage })),
)
const ShopPage = lazy(() =>
  import('./features/shop/ShopPage').then((module) => ({ default: module.ShopPage })),
)

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <StarIcon size={54} color="pink" rotation={12} />
      <span>چند لحظه برای چیدن اکسسوری‌ها…</span>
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

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="product/:slug" element={<ProductPage />} />
              <Route path="auth" element={<AuthPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </StoreProvider>
    </BrowserRouter>
  )
}

export default App
