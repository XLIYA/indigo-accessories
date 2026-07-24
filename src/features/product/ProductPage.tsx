import { ChevronLeft, Heart, PackageCheck, ShieldCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { formatNumber, formatPrice } from '../../lib/format'
import { ReviewForm } from '../reviews/ReviewForm'
import { ReviewList } from '../reviews/ReviewList'
import { ProductCard } from '../shop/ProductCard'
import { ProductGallery } from './ProductGallery'

export function ProductPage() {
  const { slug } = useParams()
  const {
    products,
    reviews,
    likedProductIds,
    toggleLike,
    incrementView,
  } = useStore()
  const viewed = useRef(false)
  const product = products.find((item) => item.slug === slug)

  useEffect(() => {
    if (product && !viewed.current) {
      viewed.current = true
      incrementView(product.id)
    }
  }, [incrementView, product])

  if (!product) {
    return (
      <div className="not-found shell">
        <StarIcon size={88} color="pink" />
        <h1>این محصول پیدا نشد</h1>
        <Link to="/shop" className="button button-dark">بازگشت به فروشگاه</Link>
      </div>
    )
  }

  const liked = likedProductIds.includes(product.id)
  const productReviews = reviews.filter(
    (review) => review.type === 'product' && review.productId === product.id,
  )
  const related = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categories.some((category) =>
          product.categories.some((target) => target.id === category.id),
        ),
    )
    .slice(0, 3)

  return (
    <div className="product-page shell">
      <nav className="breadcrumbs" aria-label="مسیر صفحه">
        <Link to="/">خانه</Link>
        <ChevronLeft />
        <Link to="/shop">فروشگاه</Link>
        <ChevronLeft />
        <span>{product.name}</span>
      </nav>

      <div className="product-detail-grid">
        <ProductGallery images={product.images} name={product.name} />
        <section className="product-info">
          <span className="eyebrow latin">
            {product.inStock ? 'IN STOCK' : 'SOLD OUT'}
          </span>
          <h1>{product.name}</h1>
          <div className="product-rating">
            <StarIcon size={22} color="pink" />
            <strong>{product.averageRating.toLocaleString('fa-IR')}</strong>
            <a href="#product-reviews">
              {productReviews.length.toLocaleString('fa-IR')} نظر
            </a>
            <span>{formatNumber(product.viewCount)} بازدید</span>
          </div>
          <p className="product-price">{formatPrice(product.price)}</p>
          <p className="product-description">{product.description}</p>
          <div className={`inventory-status ${product.inStock ? 'in-stock' : 'out-stock'}`}>
            <span />
            {product.inStock
              ? `${product.stockQuantity.toLocaleString('fa-IR')} عدد موجود`
              : 'فعلاً ناموجود'}
          </div>
          <button
            type="button"
            className={`button wishlist-cta ${liked ? 'is-liked' : ''}`}
            onClick={() => toggleLike(product.id)}
          >
            <Heart fill={liked ? 'currentColor' : 'none'} />
            {liked ? 'در پسندیده‌های توست' : 'افزودن به پسندیده‌ها'}
          </button>

          <div className="product-assurances">
            <span><PackageCheck /> بسته‌بندی آماده هدیه</span>
            <span><ShieldCheck /> بررسی کیفیت پیش از ارسال</span>
          </div>

          <details open>
            <summary>درباره این محصول</summary>
            <p>{product.description}</p>
          </details>
          <details>
            <summary>نحوه استفاده و نگهداری</summary>
            <p>{product.usageText}</p>
          </details>
          <details>
            <summary>مشخصات</summary>
            <dl className="spec-list">
              {product.specs.map((spec) => (
                <div key={spec.key}>
                  <dt>{spec.key}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
      </div>

      <section className="product-reviews-section" id="product-reviews">
        <div className="section-heading">
          <div>
            <span className="eyebrow latin">YOUR SAY</span>
            <h2>نظرها درباره {product.name}</h2>
          </div>
        </div>
        <div className="reviews-layout">
          <ReviewList reviews={productReviews} />
          <ReviewForm type="product" productId={product.id} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow latin">YOU MAY ALSO LIKE</span>
              <h2>این‌ها هم به حالت می‌آیند</h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                liked={likedProductIds.includes(item.id)}
                onToggleLike={toggleLike}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
