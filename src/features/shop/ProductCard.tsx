import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../lib/format'
import type { Product } from '../../lib/types'

interface ProductCardProps {
  product: Product
  liked: boolean
  onToggleLike: (productId: string) => void
}

export function ProductCard({
  product,
  liked,
  onToggleLike,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <Link
        to={`/product/${product.slug}`}
        className="product-card-link"
        aria-label={`${product.name}، ${formatPrice(product.price)}`}
      >
        <div className="product-image-wrap">
          <img
            src={product.images[0]}
            alt={product.name}
            className="product-image"
            loading="lazy"
          />
          {!product.inStock && <span className="stock-badge">ناموجود</span>}
          {product.featured && product.inStock && (
            <span className="new-badge latin">BEST</span>
          )}
        </div>
        <div className="product-meta">
          <div>
            <h3>{product.name}</h3>
            <p>{product.categories.map((category) => category.name).join(' • ')}</p>
          </div>
          <strong>{formatPrice(product.price)}</strong>
        </div>
      </Link>
      <button
        type="button"
        className={`like-button ${liked ? 'is-liked' : ''}`}
        aria-label={liked ? `حذف ${product.name} از پسندیده‌ها` : `پسندیدن ${product.name}`}
        aria-pressed={liked}
        onClick={() => onToggleLike(product.id)}
      >
        <Heart fill={liked ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}
