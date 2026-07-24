import { ArrowLeft, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { ProductCard } from '../shop/ProductCard'

export function FavoritesPage() {
  const { products, likedProductIds, toggleLike } = useStore()
  const likedProducts = products.filter((product) =>
    likedProductIds.includes(product.id),
  )

  return (
    <div className="favorites-page shell">
      <header className="favorites-hero">
        <div>
          <span className="eyebrow latin">SAVED FOR YOUR MOOD</span>
          <h1>پسندیده‌های تو</h1>
          <p>
            انتخاب‌هایی که برای بعد نگه داشتی، همیشه همین‌جا منتظرت می‌مانند.
          </p>
        </div>
        <div className="favorites-count" aria-label={`${likedProducts.length.toLocaleString('fa-IR')} محصول پسندیده`}>
          <Heart fill="currentColor" aria-hidden="true" />
          <strong>{likedProducts.length.toLocaleString('fa-IR')}</strong>
          <span>محصول</span>
        </div>
      </header>

      {likedProducts.length > 0 ? (
        <>
          <div className="favorites-toolbar">
            <span>{likedProducts.length.toLocaleString('fa-IR')} انتخاب ذخیره‌شده</span>
            <Link to="/shop" className="text-link">
              ادامهٔ دیدن فروشگاه <ArrowLeft />
            </Link>
          </div>
          <div className="product-grid">
            {likedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                liked
                onToggleLike={toggleLike}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state favorites-empty">
          <StarIcon color="periwinkle" size={68} rotation={14} />
          <h2>هنوز چیزی را برای بعد نگه نداشتی</h2>
          <p>قلب کنار هر محصول را بزن تا انتخاب‌هایت اینجا جمع شوند.</p>
          <Link to="/shop" className="button button-dark">
            رفتن به فروشگاه <ArrowLeft />
          </Link>
        </div>
      )}
    </div>
  )
}
