import { Edit3, ExternalLink, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/useStore'
import { InstallAppCard } from '../pwa/InstallAppCard'
import {
  OfflineAdminNotice,
} from '../pwa/OnlineStatus'
import { useOnlineStatus } from '../pwa/useOnlineStatus'
import { formatNumber, formatPrice } from '../../lib/format'
import type { Product } from '../../lib/types'
import { canAccessAdmin } from './admin-utils'
import { CategoryManager } from './CategoryManager'
import { DashboardCards } from './DashboardCards'
import { ProductEditor } from './ProductEditor'

export function AdminPage() {
  const { products, categories, profile, deleteProduct } = useStore()
  const [query, setQuery] = useState('')
  const [editorProduct, setEditorProduct] = useState<Product | 'new' | null>(null)
  const online = useOnlineStatus()

  const visibleProducts = products.filter((product) =>
    product.name.includes(query.trim()),
  )
  const metrics = useMemo(
    () => ({
      products: products.length,
      categories: categories.length,
      outOfStock: products.filter((product) => !product.inStock).length,
      totalViews: products.reduce((sum, product) => sum + product.viewCount, 0),
    }),
    [categories.length, products],
  )

  if (!profile || !canAccessAdmin(profile)) {
    return (
      <div className="not-found shell">
        <h1>دسترسی به این بخش محدود است</h1>
        <p>فقط مدیر فروشگاه می‌تواند این صفحه را ببیند.</p>
        <Link to="/" className="button button-dark">بازگشت به خانه</Link>
      </div>
    )
  }

  return (
    <div className="admin-page shell">
      <header className="admin-header">
        <div>
          <span className="eyebrow latin">INDIGO CONTROL ROOM</span>
          <h1>پنل مدیریت</h1>
          <p>سلام {profile.displayName}؛ وضعیت امروز فروشگاه اینجاست.</p>
        </div>
        <Link to="/" className="button button-ghost">
          مشاهده فروشگاه <ExternalLink />
        </Link>
      </header>

      <InstallAppCard />
      {!online && <OfflineAdminNotice />}

      <DashboardCards metrics={metrics} />

      <fieldset className="admin-online-actions" disabled={!online}>
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="eyebrow latin">CATALOG</span>
              <h2>محصول‌ها</h2>
            </div>
            <button type="button" className="button button-dark" onClick={() => setEditorProduct('new')}>
              <Plus /> محصول جدید
            </button>
          </div>
          <label className="admin-search">
            <Search />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجوی نام محصول..." />
          </label>
          <div className="admin-product-list">
            {visibleProducts.map((product) => (
              <article key={product.id}>
                <img src={product.images[0]} alt="" />
                <div className="admin-product-main">
                  <strong>{product.name}</strong>
                  <span>{formatPrice(product.price)}</span>
                </div>
                <div className="admin-product-stats">
                  <span>{formatNumber(product.stockQuantity)} موجود</span>
                  <span>{formatNumber(product.viewCount)} بازدید</span>
                  <span>{formatNumber(product.likeCount)} پسند</span>
                </div>
                <span className={`admin-stock ${product.inStock ? 'is-in' : 'is-out'}`}>
                  {product.inStock ? 'موجود' : 'ناموجود'}
                </span>
                <div className="admin-row-actions">
                  <button type="button" onClick={() => setEditorProduct(product)} aria-label={`ویرایش ${product.name}`}>
                    <Edit3 />
                  </button>
                  <button
                    type="button"
                    aria-label={`حذف ${product.name}`}
                    onClick={() => {
                      if (window.confirm(`محصول «${product.name}» حذف شود؟`)) {
                        deleteProduct(product.id)
                      }
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <CategoryManager />

        {editorProduct && (
          <ProductEditor
            product={editorProduct === 'new' ? undefined : editorProduct}
            onDone={() => setEditorProduct(null)}
          />
        )}
      </fieldset>
    </div>
  )
}
